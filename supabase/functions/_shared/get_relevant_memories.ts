/**
 * Memory Retrieval Pipeline with Hybrid HyDE
 *
 * Full pipeline:
 * 1. Adaptive Short-Circuit Check (skip HyDE for high-confidence entity matches)
 * 2. Parallel Generation: HyDE document + Entity search
 * 3. Parallel Embedding: HyDE doc + Raw query
 * 4. Parallel Vector Search: Search with both embeddings
 * 5. RRF Merge: Combine results (0.6 HyDE / 0.4 Raw)
 * 6. Rerank → BM25 Boost → Entity Boost → Confidence Filter → Top-5
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fastPathThreshold } from "./fast-threshold.ts";
import { HuggingFaceClient, HFRerankResponse } from "./huggingface-client.ts";
import { AnthropicClient, type ClientContext } from "./anthropic-client.ts";
import { Logger } from "./utils.ts";
import { generateHyDEWithFallback, shouldSkipHyDE } from "./hyde-generator.ts";
import { queryVector, QUERY_VECTOR_TTL_DAYS, type QueryVectorStore } from "./query-vector-cache.ts";
import { EMBEDDING_MODEL } from "./embedding-provider.ts";
import { mergeHydeAndRawResults, fallbackToRawResults, reciprocalRankFusion } from "./rrf.ts";
import { applyQualityPenalties } from "./quality-penalties.ts";
import { shortPrompts, type ShortPrompt } from "./reply-lane.ts";
import { deduplicateByContent, applyServerMMR, applyKeywordBoost as applyPostMMRKeywordBoost } from "./mmr.ts";

type Candidate = {
    id: string;
    content: string;
    contextual_content?: string;  // Contextual retrieval: LLM-generated context prefix + raw content
    gravity_score?: number;
    vector_similarity?: number;   // Raw cosine similarity from RPC (1 - distance)
    entity_boost?: boolean;
    rrf_score?: number;  // Added by RRF merge
    platform?: string;   // Source platform (gemini, chatgpt, claude, claude-code)
    speakers?: string[]; // Turn speakers (e.g. ["user"], ["user","assistant"])
    impact_score?: number;     // Holmes-Rahe: 0-100, from memory-classifier.ts
    intimacy_level?: number;   // Aron's 36 Questions: 0-3, from memory-classifier.ts
    content_category?: string; // emotional/technical/factual/mixed
    is_question?: boolean;     // True if content is a question (scoring penalty, not filter)
};
export type CandidateWithScore = Candidate & { rerank_score: number };

export interface SearchOptions {
    topK?: number;
    useHyde?: boolean;  // Default: true
    hydeWeight?: number;  // Default: 0.6
    fast?: boolean;       // Skip HyDE, reranking, entity search. ~200ms.
    confidenceThreshold?: number; // Override default 0.40 confidence filter
    mmrLambda?: number;   // MMR diversity/relevance trade-off (0.35 for synthesis, 0.5 default)
    recentTopics?: string[];  // Recent topic words for implicit query enrichment
    conversationWindow?: Array<{ role: string; content: string }>;  // Recent messages for coreference resolution
    edgeFunction?: string;  // Source edge function for cost attribution
    excludePlatforms?: string[];  // Platforms to exclude from results (e.g. ["claude-code"])
    speakerFilter?: string;       // Only return turns containing this speaker (e.g. "user"). Filters on speakers[] array.
    queryType?: string;           // 'technical' for code queries — skips HyDE, increases BM25 weight
    isRecallQuery?: boolean;      // True when user is trying to recall past conversation — tightens echo filtering
    _diagnostics?: Record<string, any>;  // Mutable output bag for pipeline stage diagnostics
    // Receives the query embedding, so the caller can reuse it; and, when
    // wantJudgeCandidates is set, the fast path's candidates before the score cut.
    _capture?: { queryEmbedding?: number[]; wantJudgeCandidates?: boolean; judgeCandidates?: any[]; shortPrompts?: ShortPrompt[] };
}

// ========================================================================
// QUERY DECOMPOSITION
// Breaks multi-faceted queries into focused sub-queries for parallel retrieval.
// Only triggers when multi-hop/compound signals detected (regex gate).
// ========================================================================

// ========================================================================
// COREFERENCE RESOLUTION
// Resolves implicit references ("that", "it", "the other one") using
// recent conversation context. Only triggers when conversation window
// is provided AND query contains pronouns/demonstratives with low entity count.
// ========================================================================

const IMPLICIT_SIGNALS = /\b(it|that|this|those|these|them|the other|above|below|same|previous|earlier|last one|the one)\b/i;
const HAS_NAMED_ENTITY = /(?<=[.!?\s]|^)[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]+)+|"[^"]+"|'[^']+'/;
const HAS_TECH_KEYWORD = /\b(?:python|javascript|typescript|rust|react|docker|gemini|chatgpt|claude)\b/i;
const HAS_ENTITIES = { test: (s: string) => HAS_NAMED_ENTITY.test(s) || HAS_TECH_KEYWORD.test(s) };

/**
 * Resolve implicit references in a query using conversation context.
 * Returns the enriched query, or null if no resolution needed/possible.
 */
async function resolveImplicitQuery(
    query: string,
    conversationWindow: Array<{ role: string; content: string }>,
    anthropicApiKey: string,
    requestId?: string,
    context?: ClientContext
): Promise<string | null> {
    if (!conversationWindow || conversationWindow.length === 0) return null;
    if (!IMPLICIT_SIGNALS.test(query)) return null;
    if (HAS_ENTITIES.test(query)) return null; // Already has explicit entities
    if (!anthropicApiKey) return null;

    try {
        const contextStr = conversationWindow
            .map(m => `${m.role}: ${m.content}`)
            .join('\n');

        const client = new AnthropicClient(anthropicApiKey, context);
        const result = await client.generateJsonCompletion<{ resolvedQuery: string; changed: boolean }>(
            `You resolve implicit references in search queries using recent conversation context. Given the conversation window and the query, replace pronouns/demonstratives ("it", "that", "the other one", etc.) with their referents from the conversation. Return JSON: {"resolvedQuery": "the explicit query", "changed": true/false}. If no resolution is needed, return the original query with changed=false.`,
            `Recent conversation:\n${contextStr}\n\nQuery to resolve: "${query}"`,
            { maxTokens: 150, temperature: 0.0, operation: 'coreference_resolution' },
            requestId
        );

        if (result.changed && result.resolvedQuery && result.resolvedQuery !== query) {
            Logger.info(`Coreference resolved: "${query}" → "${result.resolvedQuery}"`, { requestId });
            return result.resolvedQuery;
        }
        return null;
    } catch (e) {
        Logger.warn(`Coreference resolution failed: ${(e as Error).message}`, { requestId });
        return null;
    }
}

// ========================================================================
// QUERY DECOMPOSITION
// ========================================================================

/** Detects queries likely to benefit from decomposition */
const MULTI_HOP_SIGNALS = /\b(compare|contrast|relate|connect|bridge|cross.?reference|vs\.?|versus)\b|\b(what|who|where).*\b(and|then|also)\b.*\b(what|who|where)\b|\b(from|on|in)\s+(gemini|chatgpt|claude)\b.*\b(from|on|in)\s+(gemini|chatgpt|claude)\b/i;

interface DecomposedQuery {
    subQueries: string[];
    reasoning: string;
}

/**
 * Decompose a complex query into focused sub-queries using Haiku.
 * Returns null if decomposition is unnecessary or fails.
 */
async function decomposeQuery(
    query: string,
    anthropicApiKey: string,
    requestId?: string,
    context?: ClientContext
): Promise<DecomposedQuery | null> {
    if (!MULTI_HOP_SIGNALS.test(query)) return null;
    if (!anthropicApiKey) return null;

    try {
        const client = new AnthropicClient(anthropicApiKey, context);
        const result = await client.generateJsonCompletion<DecomposedQuery>(
            `You decompose complex search queries into 2-3 focused sub-queries for a personal conversation memory search system. Each sub-query should target a distinct information need. Return JSON: {"subQueries": ["query1", "query2"], "reasoning": "brief explanation"}. If the query is already focused enough, return {"subQueries": [], "reasoning": "no decomposition needed"}.`,
            `Query: "${query}"`,
            { maxTokens: 200, temperature: 0.0, operation: 'query_decomposition' },
            requestId
        );

        if (result.subQueries && result.subQueries.length >= 2) {
            Logger.info(`Query decomposed into ${result.subQueries.length} sub-queries: ${result.subQueries.join(' | ')}`, { requestId });
            return result;
        }
        return null;
    } catch (e) {
        Logger.warn(`Query decomposition failed: ${(e as Error).message}`, { requestId });
        return null;
    }
}

/**
 * Extract platform mention from a user query (e.g. "on Gemini" → "gemini").
 * Ported from src/context-retrieval.js — keep in sync.
 */
function extractPlatformMention(message: string): string | null {
    const m = message.match(/\b(notebooklm|notebook\s*lm|gemini|chatgpt|claude[- ]code|claude)\b/i);
    if (!m) return null;
    return m[1].toLowerCase().replace(/\s+/g, '-');
}

/**
 * Apply platform-mismatch penalty to reranked results (Gap 3).
 * When user asks about a specific platform, penalize items from other platforms.
 * Mutates the array in place: re-sorts and removes items below threshold.
 */
function applyPlatformPenalty(
    query: string,
    results: CandidateWithScore[],
    confidenceThreshold?: number,
    requestId?: string,
): void {
    const targetPlatform = extractPlatformMention(query);
    if (!targetPlatform || results.length === 0) return;

    for (const c of results) {
        if (c.platform && c.platform !== targetPlatform) {
            c.rerank_score *= 0.3;
        }
    }
    // Re-sort after penalty
    results.sort((a, b) => b.rerank_score - a.rerank_score);
    // Remove items that dropped below threshold
    const threshold = confidenceThreshold ?? 0.40;
    while (results.length > 0 && results[results.length - 1].rerank_score < threshold) {
        results.pop();
    }
    Logger.info(`Platform-mismatch penalty applied for target="${targetPlatform}"`, { requestId });
}

/**
 * Detect if a query is a recall attempt (user trying to remember past conversation).
 * Returns 0-1 confidence score. Used to tighten echo filtering thresholds.
 */
function detectRecallIntent(query: string): number {
    const q = query.toLowerCase();
    let score = 0;
    // Strong signals (each adds 0.4)
    if (/\b(?:do you|can you)\s+remember\b/.test(q)) score += 0.4;
    if (/\bwhat (?:did|were) we (?:say|talk|discuss)/.test(q)) score += 0.4;
    if (/\bwe (?:talked|discussed|mentioned|said|were saying)\s+about\b/.test(q)) score += 0.4;
    if (/\bfrom (?:earlier|before|last time|our (?:previous|last))/.test(q)) score += 0.4;
    // Statement-form recall (0.4) — "that was a great conversation about X"
    if (/\bthat was (?:a |an )?(?:great |good |nice |interesting |fun )?(?:conversation|discussion|chat)\b/.test(q)) score += 0.4;
    // "we had a conversation about X"
    if (/\bwe (?:had a |were having a )?(?:conversation|discussion|chat)\s+(?:about|regarding|on)\b/.test(q)) score += 0.4;
    // Moderate signals (each adds 0.25)
    if (/\bremember when\b/.test(q)) score += 0.25;
    if (/\bwhat was (?:that|the)\b/.test(q)) score += 0.25;
    if (/\byou (?:told|said|mentioned|explained)\b/.test(q)) score += 0.25;
    if (/\bin (?:that|our) (?:conversation|discussion|chat)\b/.test(q)) score += 0.25;
    if (/\bwe (?:were|are) (?:just )?(?:talking|discussing|saying)\b/.test(q)) score += 0.25;
    // "we discussed X" (without requiring "about" after it)
    if (/\b(?:we|you)\s+discussed\b/.test(q)) score += 0.25;
    // Temporal marker + recall word combination
    if (/\b(?:yesterday|this morning|last (?:night|week|time)|the other day|earlier today)\b/.test(q) &&
        /\b(?:about|conversation|discussed|talked|chat)\b/.test(q)) score += 0.25;
    // "when we discussed/talked about"
    if (/\b(?:when|as)\s+we\s+(?:discussed|talked|were\s+talking)\b/.test(q)) score += 0.25;
    // "I told/shared/mentioned/brought up"
    if (/\bI (?:told|shared|mentioned|brought up)\b/.test(q)) score += 0.25;
    return Math.min(score, 1.0);
}

/**
 * Filter self-referential results using 3-layer defense:
 *
 * Layer A (lexical): Word overlap — catches exact/near-exact echoes.
 * Layer B (semantic): Embedding distance + new-information ratio — catches
 *   rephrased recall attempts by detecting high vector similarity + low
 *   lexical divergence from the query. A result semantically identical to
 *   the query but adding no new words is an echo, not an answer.
 * Layer C (verbatim): Substring containment for long content.
 *
 * When isRecallQuery=true, thresholds are tightened because the probability
 * of echo contamination is much higher.
 */
function filterQueryEchoes(query: string, candidates: Candidate[], isRecallQuery = false): Candidate[] {
    const ECHO_STOP = new Set([
        'the','and','for','with','from','that','this','have','has','what','when',
        'where','which','who','how','why','are','was','were','been','being','can',
        'could','should','would','will','not','but','about','into','than','then',
        'them','they','your','you','our','its','his','her','their','does','did',
        'top','best','most','need','needs','want','use','like','just','also',
        'some','any','all','each','every','tell','know','think','make','take',
        'talked','discussed','mentioned','said','remember','conversation',
        'earlier','before','saying','were',
    ]);
    const queryNorm = query.toLowerCase().replace(/[^\w\s]/g, '').trim();
    const queryWords = new Set(queryNorm.split(/\s+/).filter(w => w.length > 2 && !ECHO_STOP.has(w)));
    if (queryWords.size === 0) return candidates;

    // Thresholds tighten when query is a recall attempt.
    // Short queries (< 4 significant words) skip lexical overlap entirely:
    // "favorite movie" has 100% overlap with any result about movies,
    // but that's the desired content, not an echo.
    const shortQuery = queryWords.size < 4;
    const lexicalThreshold = shortQuery ? 1.01 : (isRecallQuery ? 0.50 : 0.70);
    const semanticSimilarityGate = isRecallQuery ? 0.60 : 0.72;
    const newInfoThreshold = isRecallQuery ? 0.35 : 0.25;

    return candidates.filter(c => {
        const rawContent = c.content || '';
        // For multi-speaker chunks, analyze only the USER portion for echo detection.
        // Assistant responses in the same chunk inflate new-info ratio with irrelevant words.
        const speakers = c.speakers;
        let analysisContent = rawContent;
        if (Array.isArray(speakers) && speakers.includes('assistant') && speakers.includes('user')) {
            // Extract text before first "Assistant:" marker
            const assistantIdx = rawContent.indexOf('Assistant:');
            const asstAltIdx = rawContent.indexOf('\nA:');
            const splitIdx = assistantIdx >= 0 ? assistantIdx : (asstAltIdx >= 0 ? asstAltIdx : -1);
            if (splitIdx > 0) {
                analysisContent = rawContent.substring(0, splitIdx);
            }
        }

        const contentNorm = analysisContent.toLowerCase().replace(/[^\w\s]/g, '').trim();
        const contentWords = new Set(contentNorm.split(/\s+/).filter(w => w.length > 2 && !ECHO_STOP.has(w)));
        if (contentWords.size < 3) return true; // too few content words for reliable echo detection

        // ── Layer A: Lexical overlap (threshold-adjusted for recall queries) ─
        const overlap = [...queryWords].filter(w => contentWords.has(w)).length;
        const overlapRatio = overlap / Math.max(queryWords.size, 1);
        if (overlapRatio > lexicalThreshold) {
            return false;
        }

        // ── Layer B: Embedding distance + new-information ratio ─────────────
        // High vector_similarity = semantically close to query.
        // Low new-information ratio = doesn't add words the query doesn't have.
        // Both together = restated query, not useful content.
        const vecSim = c.vector_similarity ?? 0;
        if (vecSim > semanticSimilarityGate && contentWords.size > 0) {
            const newWords = [...contentWords].filter(w => !queryWords.has(w));
            const newInfoRatio = newWords.length / contentWords.size;
            if (newInfoRatio < newInfoThreshold) {
                return false;
            }
        }

        // ── Layer C: Verbatim containment ───────────────────────────────────
        // Skip for short queries: "favorite movie" appearing in "My favorite movie
        // is Sound of Music" is the desired answer, not an echo.
        if (!shortQuery && queryNorm.length >= 10 && contentNorm.includes(queryNorm)) {
            return false;
        }

        return true;
    });
}

/** Escape regex special characters in a string */
function escapeRegex(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Simple BM25-style keyword boost. maxBoost defaults to 0.3 (30%), raised to 0.5 for technical queries. */
function applyBm25Boost(query: string, items: CandidateWithScore[], maxBoost = 0.3): CandidateWithScore[] {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return items;

    const bm25Scores = items.map((item) => {
        // Use contextual_content for BM25 boost — richer text includes topic keywords
        const txt = ((item as any).contextual_content || item.content).toLowerCase();
        let score = 0;
        for (const term of terms) {
            const escaped = escapeRegex(term);
            const matches = txt.match(new RegExp(`\\b${escaped}\\b`, "g")) ?? [];
            score += matches.length;
        }
        return score;
    });

    const maxScore = Math.max(...bm25Scores, 1);
    return items.map((item, i) => {
        let boost = (maxBoost * bm25Scores[i]) / maxScore;

        // Apply Entity Boost (0.1) if present
        if (item.entity_boost) {
            boost += 0.1;
        }

        return {
            ...item,
            rerank_score: item.rerank_score + boost,
        };
    });
}

/**
 * Gravity boost: gives high-salience memories a tiebreaker advantage.
 * Applied AFTER BM25 boost, BEFORE confidence filter.
 * Additive (max +0.15) — cannot promote irrelevant content above threshold.
 * Preserves reranker's semantic judgment while ensuring important memories surface.
 */
function applyGravityBoost(items: CandidateWithScore[]): CandidateWithScore[] {
    const MAX_GRAVITY_BOOST = 0.15;
    const GRAVITY_NORMALIZATION = 4.5; // theoretical max gravity score

    return items.map(c => {
        const gravity = (c as any).gravity_score ?? 0;
        const normalizedGravity = Math.min(gravity / GRAVITY_NORMALIZATION, 1.0);
        const boost = normalizedGravity * MAX_GRAVITY_BOOST;
        return {
            ...c,
            rerank_score: c.rerank_score + boost,
        };
    });
}

/**
 * Pool for a search whose results a model judges. Recall set, 2026-11-15: with
 * 50 rows and a 0.5 floor the judge was handed 2 to 10 whole messages for most
 * questions, and for questions about the user's own statements the right one
 * was often not among them. The judge only ever sees the closest 10, so a
 * lower floor matters exactly when fewer than 10 clear 0.5.
 */
// Measured the same day at { size: 100, floor: 0.4 } with ef_search 200: no
// question gained, several correct answers ranked lower, searches slower.
// The three questions it was meant for already had 10 messages shown, none
// of them the right one, so the pool was not their problem. Back to 50 / 0.5.
//
// questions: stored messages marked is_question are let in. The filter was
// built so that old attempts to recall would not come back as memories; with
// a judge, recall attempts are removed by recall-attempts.ts and the judge
// reads the rest. Batch 3 (2026-12-10): five of seven failures were the
// user's own questions ("is it true that the word meritocracy…"), three of
// them the closest message of all to what was asked.
// Exact (2026-12-23): the index is approximate, and for one recall question it
// left out the closest message of all; four of 153 lost one of their ten closest.
export const JUDGE_POOL = { size: 50, floor: 0.5, questions: true, exact: true };

/**
 * Perform vector search with a given embedding
 */
async function vectorSearch(
    supabase: any,
    embedding: number[],
    userId: string,
    boostEntityIds: string[],
    topK: number,
    requestId?: string,
    profileId?: string,
    projectId?: string,
    // Rows read from the index, and the similarity floor. A caller that judges
    // relevance itself asks for a wider, lower pool (see JUDGE_POOL below).
    pool: { size: number; floor: number; questions?: boolean; exact?: boolean } = { size: 50, floor: 0.5 }
): Promise<Candidate[]> {
    const { data, error } = await supabase
        .rpc("match_messages_with_gravity", {
            query_embedding: embedding,
            match_threshold: pool.floor,
            match_count: topK,
            exclude_recent_seconds: 120,
            p_user_id: userId,
            boost_entity_ids: boostEntityIds,
            p_profile_id: profileId,
            p_project_id: projectId || null,
            p_candidate_pool: pool.size,
            ...(pool.questions ? { p_include_questions: true } : {}),
            ...(pool.exact ? { p_exact: true } : {}),
        });

    if (error) {
        Logger.error("Vector search RPC error", { requestId, error: error.message });
        throw new Error(`RPC Error: ${error.message}`);
    }

    return (data as Candidate[]) || [];
}

/**
 * Search for entities matching the query embedding, with text fallback
 */
// Concept synonym expansion for server-side entity text search
// Maps vague referential terms → domain-specific equivalents
const CONCEPT_SYNONYMS: Record<string, string[]> = {
    // Domain synonyms
    'nfl': ['football', 'player', 'quarterback'],
    'football': ['nfl', 'player'],
    'player': ['athlete'], 'players': ['athletes'],
    'weight': ['diet', 'fitness', 'kg'],
    'diet': ['weight', 'nutrition'],
    'fitness': ['exercise', 'workout'],
    'goal': ['target', 'objective'], 'goals': ['targets', 'objectives'],
    'book': ['reading', 'author'], 'books': ['reading', 'authors'],
    'level': ['mode', 'tier'], 'levels': ['modes', 'tiers'],
    'tier': ['mode', 'level'], 'tiers': ['modes', 'levels'],
    // Emotional synonym clusters (must stay in sync with browser-search.js)
    'grief': ['loss', 'mourning', 'bereavement', 'death'],
    'loss': ['grief', 'mourning', 'death', 'passing'],
    'mourning': ['grief', 'loss', 'bereavement'],
    'anxiety': ['stress', 'worry', 'panic', 'nervous', 'anxious'],
    'anxious': ['anxiety', 'stressed', 'worried', 'nervous'],
    'stress': ['anxiety', 'pressure', 'overwhelmed', 'burnout'],
    'overwhelmed': ['stress', 'burnout', 'exhausted', 'drained'],
    'depressed': ['sad', 'depression', 'hopeless', 'down'],
    'sad': ['unhappy', 'depressed', 'heartbroken', 'upset'],
    'lonely': ['alone', 'isolated', 'loneliness', 'disconnected'],
    'loneliness': ['lonely', 'isolated', 'alone'],
    'angry': ['frustrated', 'mad', 'furious', 'resentful'],
    'frustrated': ['angry', 'annoyed', 'irritated'],
    'breakup': ['ex', 'separation', 'divorce', 'heartbreak'],
    'divorce': ['breakup', 'separation', 'custody'],
    'love': ['romance', 'relationship', 'partner', 'crush'],
    'happy': ['joy', 'excited', 'grateful', 'content'],
    'grateful': ['thankful', 'appreciation', 'gratitude'],
    'proud': ['achievement', 'accomplishment', 'milestone'],
    'trauma': ['ptsd', 'abuse', 'recovery', 'healing'],
    'healing': ['recovery', 'therapy', 'coping'],
    'confused': ['uncertain', 'lost', 'bewildered', 'ambivalent'],
    'guilty': ['shame', 'embarrassment', 'regret', 'remorse'],
    'jealous': ['envy', 'insecurity', 'resentment'],
    'nostalgic': ['longing', 'homesick', 'wistful', 'reminiscent'],
    'parent': ['mom', 'dad', 'mother', 'father', 'parenting'],
    'child': ['kid', 'son', 'daughter', 'baby'],
};

/**
 * Load dynamic synonyms from entity_relationships with high co-occurrence.
 * Cached per-request (called once at pipeline start, reused for all expansions).
 */
async function loadDynamicSynonyms(
    supabase: any,
    userId: string,
    requestId?: string
): Promise<Record<string, string[]>> {
    try {
        const { data, error } = await supabase
            .from('entity_relationships')
            .select(`
                entity_id_1,
                entity_id_2,
                relationship_strength,
                entity1:entities!entity_relationships_entity_id_1_fkey(canonical_name),
                entity2:entities!entity_relationships_entity_id_2_fkey(canonical_name)
            `)
            .gte('relationship_strength', 0.7)
            .limit(50);

        if (error || !data) return {};

        const synonyms: Record<string, string[]> = {};
        for (const row of data) {
            const name1 = (row.entity1 as any)?.canonical_name?.toLowerCase();
            const name2 = (row.entity2 as any)?.canonical_name?.toLowerCase();
            if (!name1 || !name2 || name1 === name2) continue;

            if (!synonyms[name1]) synonyms[name1] = [];
            if (!synonyms[name2]) synonyms[name2] = [];
            if (!synonyms[name1].includes(name2)) synonyms[name1].push(name2);
            if (!synonyms[name2].includes(name1)) synonyms[name2].push(name1);
        }

        const count = Object.keys(synonyms).length;
        if (count > 0) {
            Logger.info(`Dynamic synonyms loaded: ${count} entries`, { requestId });
        }
        return synonyms;
    } catch (e) {
        Logger.warn(`Dynamic synonym load failed: ${(e as Error).message}`, { requestId });
        return {};
    }
}

function expandQueryWithSynonyms(query: string, dynamicSynonyms?: Record<string, string[]>): string {
    const words = query.toLowerCase().split(/\s+/);
    const expansions: string[] = [];
    for (const word of words) {
        // Check static synonyms first
        const synonyms = CONCEPT_SYNONYMS[word];
        if (synonyms) expansions.push(...synonyms);
        // Check dynamic synonyms from entity co-occurrences
        if (dynamicSynonyms) {
            const dynSyns = dynamicSynonyms[word];
            if (dynSyns) expansions.push(...dynSyns);
        }
    }
    return expansions.length > 0 ? query + ' ' + [...new Set(expansions)].join(' ') : query;
}

/** Emotional terms regex for detecting emotional queries */
const EMOTIONAL_QUERY_TERMS = /\b(grief|loss|mourning|sad|happy|angry|anxious|depressed|lonely|love|breakup|trauma|healing|stress|fear|joy|proud|grateful|frustrated|overwhelmed|heartbroken|guilty|jealous|confused|nostalgic|divorce|shame|regret|worried|nervous|excited|hopeless|isolated)\b/gi;

/**
 * Search by emotion_keywords GIN index.
 * Only fires when query contains emotional terms. Returns up to 10 results
 * sorted by recency, with entity_boost=true for RRF weight.
 */
async function searchByEmotionKeywords(
    supabase: any,
    query: string,
    userId: string,
    requestId?: string,
    profileId?: string,
    projectId?: string | null
): Promise<Candidate[]> {
    const matches = query.toLowerCase().match(EMOTIONAL_QUERY_TERMS);
    if (!matches || matches.length === 0) return [];

    // Deduplicate and expand via static synonyms
    const uniqueTerms = [...new Set(matches.map(t => t.toLowerCase()))];
    const expanded = new Set(uniqueTerms);
    for (const term of uniqueTerms) {
        const syns = CONCEPT_SYNONYMS[term];
        if (syns) syns.forEach((s: string) => expanded.add(s));
    }

    const searchTerms = Array.from(expanded);
    Logger.info(`Emotion keyword search: [${searchTerms.join(', ')}]`, { requestId });

    try {
        const { data, error } = await supabase
            .from('chat_turns')
            .select('id, content, contextual_content, conversation_id, speakers, topics, created_at, impact_score, intimacy_level, valence, arousal, emotion_keywords, gravity_score, platform')
            .eq('user_id', userId)
            .overlaps('emotion_keywords', searchTerms)
            .not('is_question', 'eq', true)
            .order('created_at', { ascending: false })
            .limit(10);

        if (error || !data) {
            Logger.warn(`Emotion keyword search failed: ${error?.message}`, { requestId });
            return [];
        }

        Logger.info(`Emotion keyword search: ${data.length} results`, { requestId });
        return data.map((row: any) => ({
            id: row.id,
            content: row.content,
            contextual_content: row.contextual_content || undefined,
            conversation_id: row.conversation_id,
            speakers: row.speakers,
            topics: row.topics,
            created_at: row.created_at,
            impact_score: row.impact_score,
            intimacy_level: row.intimacy_level,
            valence: row.valence,
            arousal: row.arousal,
            emotion_keywords: row.emotion_keywords,
            gravity_score: row.gravity_score ?? 0,
            platform: row.platform,
            entity_boost: true,  // Treat as boosted for RRF weight
        }));
    } catch (e) {
        Logger.warn(`Emotion keyword search error: ${(e as Error).message}`, { requestId });
        return [];
    }
}

// ── Keyword candidate pool (PRECISION variant) ──────────────────────────────
// Surfaces buried-clause evidence (an event stated as an incidental clause in an
// off-topic turn) that embeds far from the query and never enters the vector pool,
// but is the only USER turn matching the query's distinctive terms. Precision-gated
// to the single-session-user win without the preference/assistant regressions:
//   - user-speaker turns only (RPC filter)
//   - strong co-occurrence: a turn must contain >= threshold distinct query keywords
//     (synthesis queries like "what kind of response would I prefer" have no single
//     turn matching enough terms → nothing injects → preference untouched).
const KEYWORD_STOPWORDS = new Set([
    "the", "a", "an", "and", "or", "but", "of", "to", "in", "on", "at", "for", "with",
    "my", "me", "i", "you", "your", "we", "our", "it", "its", "is", "are", "was", "were",
    "do", "did", "does", "have", "has", "had", "am", "be", "been", "being", "that", "this",
    "these", "those", "what", "which", "who", "whom", "when", "where", "why", "how", "whose",
    "many", "much", "long", "ago", "since", "first", "last", "latest", "earliest", "recent",
    "recently", "order", "happened", "happen", "before", "after", "day", "days", "week",
    "weeks", "month", "months", "year", "years", "time", "times", "date", "total", "get",
    "got", "make", "made", "take", "took", "use", "used", "go", "went", "about", "from",
    "into", "over", "some", "any", "most", "more", "than", "then", "there", "here", "between",
    "passed", "spend", "spent", "events", "event", "three", "two", "one", "count", "would",
    "kind", "type", "prefer", "like", "want", "regarding",
]);

function extractQueryKeywords(query: string): string[] {
    const words = query.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/);
    const seen = new Set<string>();
    const kws: string[] = [];
    for (const w of words) {
        if (w.length >= 3 && !KEYWORD_STOPWORDS.has(w) && !seen.has(w)) {
            seen.add(w);
            kws.push(w);
        }
    }
    return kws.slice(0, 8);
}

async function searchByKeywords(
    supabase: any,
    query: string,
    userId: string,
    requestId?: string,
    profileId?: string
): Promise<Candidate[]> {
    const keywords = extractQueryKeywords(query);
    if (keywords.length === 0) return [];
    const ftsQuery = keywords.join(" or ");   // websearch OR; ts_rank rewards co-occurrence
    // Strong co-occurrence threshold: for <=2 keywords require all; else >=60%.
    const threshold = keywords.length <= 2 ? keywords.length : Math.max(2, Math.ceil(keywords.length * 0.6));
    try {
        const { data, error } = await supabase.rpc("search_turns_by_keywords", {
            p_user_id: userId,
            p_query: ftsQuery,
            p_limit: 30,
            p_profile_id: profileId || null,
        });
        if (error || !data) {
            Logger.warn(`Keyword search failed: ${error?.message}`, { requestId });
            return [];
        }
        // Precision filter: keep only turns containing >= threshold distinct keywords.
        const strong = (data as any[]).filter((row) => {
            const c = (row.content || "").toLowerCase();
            const hits = keywords.reduce((n, k) => n + (c.includes(k) ? 1 : 0), 0);
            return hits >= threshold;
        });
        Logger.info(`Keyword search: [${keywords.join(", ")}] thr=${threshold} -> ${data.length} raw, ${strong.length} strong`, { requestId });
        return strong.map((row: any) => ({
            id: row.id,
            content: row.content,
            contextual_content: row.contextual_content || undefined,
            conversation_id: row.conversation_id,
            speakers: row.speakers,
            created_at: row.created_at,
            gravity_score: row.gravity_score ?? 0,
            platform: row.platform,
            entity_boost: true,
            keyword_match: true,
        } as any));
    } catch (e) {
        Logger.warn(`Keyword search error: ${(e as Error).message}`, { requestId });
        return [];
    }
}

async function searchEntities(
    supabase: any,
    embedding: number[],
    userId: string,
    queryText: string,
    requestId?: string,
    profileId?: string,
    dynamicSynonyms?: Record<string, string[]>,
    projectId?: string
): Promise<{ ids: string[]; entities: any[] }> {
    // Run embedding and text search in PARALLEL (Gap 2: entity bridging)
    // Text search always runs — catches entities that embedding similarity misses
    // (e.g., "NFL" has no vector similarity to "Walter Payton")
    const expandedQuery = expandQueryWithSynonyms(queryText, dynamicSynonyms);

    const [embeddingResult, textResult] = await Promise.allSettled([
        supabase.rpc("search_entities_by_embedding", {
            query_embedding: embedding,
            match_threshold: 0.8,
            match_count: 5,
            p_user_id: userId,
            p_profile_id: profileId,
            p_project_id: projectId || null
        }),
        supabase.rpc("search_entities_by_text", {
            p_query_text: expandedQuery,
            p_user_id: userId,
            p_match_count: 5,
            p_profile_id: profileId,
            p_project_id: projectId || null
        }),
    ]);

    const embeddingEntities = embeddingResult.status === 'fulfilled' && !embeddingResult.value.error
        ? (embeddingResult.value.data || [])
        : [];
    const textEntities = textResult.status === 'fulfilled' && !textResult.value.error
        ? (textResult.value.data || [])
        : [];

    if (embeddingResult.status === 'rejected' || (embeddingResult.status === 'fulfilled' && embeddingResult.value.error)) {
        const errMsg = embeddingResult.status === 'rejected' ? embeddingResult.reason?.message : embeddingResult.value.error?.message;
        Logger.warn("Entity embedding search failed", { requestId, error: errMsg });
    }
    if (textResult.status === 'rejected' || (textResult.status === 'fulfilled' && textResult.value.error)) {
        const errMsg = textResult.status === 'rejected' ? textResult.reason?.message : textResult.value.error?.message;
        Logger.warn("Entity text search failed", { requestId, error: errMsg });
    }

    // Merge unique by id (embedding results first — higher confidence)
    const seenIds = new Set<string>();
    const merged: any[] = [];
    for (const e of [...embeddingEntities, ...textEntities]) {
        if (!seenIds.has(e.id)) {
            seenIds.add(e.id);
            merged.push(e);
        }
    }

    const ids = merged.map((e: any) => e.id);
    if (ids.length > 0) {
        Logger.info(`Found ${ids.length} entities (${embeddingEntities.length} embedding + ${textEntities.length} text, ${ids.length} unique)`, { requestId });
    }
    if (expandedQuery !== queryText) {
        Logger.info(`Entity query expanded: "${queryText}" → "${expandedQuery}"`, { requestId });
    }

    return { ids, entities: merged };
}

// ==========================================================================
// PREFERENCE QUERY ROUTER
// Regex classifier that detects preference queries and short-circuits the
// vector pipeline. 0ms cost — runs before any embedding generation.
// ==========================================================================

/**
 * Detect if a query is asking about user preferences.
 * Returns the extracted category string (e.g. "car", "food") or null.
 *
 * Patterns:
 *   1. "what is/are/was my favorite/preferred/go-to X"
 *   2. "what X do/did I like/prefer/love/enjoy/use"
 *   3. "tell/remind me (about) my favorite/preferred X"
 *   4. "do/did I like/prefer/love/enjoy X" (value-based lookup)
 *   5. "which X is/was my favorite/preferred/go-to"
 *   6. "what kind of X do/did I like/prefer/enjoy"
 */
function detectPreferenceQuery(query: string): string | null {
    const q = query.toLowerCase().trim()
        .replace(/what's/g, 'what is');

    const patterns: RegExp[] = [
        // Pattern 1: "what is my favorite car"
        /(?:what)\s+(?:is|are|was|were)\s+my\s+(?:favorite|favourite|preferred|go-to)\s+(.+?)(?:\?|$)/,
        // Pattern 6: "what kind of food do i like" — BEFORE Pattern 2 (more specific)
        /what\s+(?:kind|type|sort)\s+of\s+(.+?)\s+(?:do|did|does|would)\s+i\s+(?:like|prefer|love|enjoy)(?:\?|$)/,
        // Pattern 2: "what car do i like"
        /what\s+(.+?)\s+(?:do|did|does|would)\s+i\s+(?:like|prefer|love|enjoy|use)(?:\?|$)/,
        // Pattern 3: "tell me my favorite car" / "remind me about my preferred food"
        /(?:tell|remind)\s+me\s+(?:about\s+)?my\s+(?:favorite|favourite|preferred|go-to)\s+(.+?)(?:\?|$)/,
        // Pattern 4: "do i like Python" (value-based)
        /(?:do|did|does)\s+i\s+(?:like|prefer|love|enjoy)\s+(.+?)(?:\?|$)/,
        // Pattern 5: "which car is my favorite"
        /which\s+(.+?)\s+(?:is|are|was|were)\s+my\s+(?:favorite|favourite|preferred|go-to)(?:\?|$)/,
    ];

    for (const pattern of patterns) {
        const match = q.match(pattern);
        if (match && match[1]) {
            // Clean up the extracted category
            const category = match[1]
                .replace(/[?.!,]/g, '')
                .trim();
            if (category.length > 0 && category.length < 50) {
                return category;
            }
        }
    }

    return null;
}

/**
 * Look up user preferences and convert to CandidateWithScore format.
 * Synthesizes content from preference fields — the table is the source of truth.
 */
async function lookupPreferencesAsCandidates(
    supabase: any,
    userId: string,
    category: string,
    requestId?: string,
    profileId?: string,
    projectId?: string
): Promise<CandidateWithScore[]> {
    const { data, error } = await supabase
        .rpc("lookup_user_preferences", {
            p_user_id: userId,
            p_category: category,
            p_limit: 10,
            p_profile_id: profileId,
            p_project_id: projectId || null
        });

    if (error) {
        Logger.warn("Preference lookup RPC failed", { requestId, error: error.message });
        return [];
    }

    if (!data || data.length === 0) return [];

    Logger.info(`Preference router: ${data.length} preferences found for "${category}"`, { requestId });

    return data.map((pref: any) => {
        // Synthesize content from structured preference data
        const sentimentLabel = pref.sentiment === 'positive' ? 'favorite'
            : pref.sentiment === 'negative' ? 'disliked'
            : '';
        const dateStr = pref.updated_at
            ? new Date(pref.updated_at).toLocaleDateString()
            : 'unknown date';

        const content = `User's ${sentimentLabel} ${pref.category}: ${pref.value}. Recorded: ${dateStr}.`;

        return {
            id: pref.source_turn_id || pref.id,
            content,
            rerank_score: pref.confidence * 0.9,  // 0.8 * 0.9 = 0.72 (above 0.40 threshold)
            preference_match: true,
        } as CandidateWithScore;
    });
}

/**
 * Detect CONCEPT/ANALOGY/THEME entities matching the query via text search.
 * Short-circuits the embedding similarity problem: "walking analogy" maps directly
 * to a CONCEPT/ANALOGY entity via trigram matching, bypassing vector distance.
 */
async function detectConceptEntities(
    supabase: any,
    query: string,
    userId: string,
    requestId?: string,
    profileId?: string,
    projectId?: string
): Promise<string[]> {
    const conceptTypes = new Set(["CONCEPT", "ANALOGY", "THEME", "TOPIC"]);

    try {
        const { data: textEntities, error } = await supabase
            .rpc("search_entities_by_text", {
                p_query_text: query,
                p_user_id: userId,
                p_match_count: 10,  // Fetch more, filter to concepts
                p_profile_id: profileId,
                p_project_id: projectId || null
            });

        if (error) {
            Logger.warn("Concept detection text search failed", { requestId, error: error.message });
            return [];
        }

        if (!textEntities || textEntities.length === 0) return [];

        // Filter to CONCEPT/ANALOGY/THEME types only
        const conceptEntities = textEntities.filter((e: any) => conceptTypes.has(e.entity_type));

        if (conceptEntities.length > 0) {
            Logger.info(`Concept detection: found ${conceptEntities.length} concept entities`, {
                requestId,
                concepts: conceptEntities.map((e: any) => `${e.canonical_name} (${e.entity_type})`).join(", ")
            });
        }

        return conceptEntities.map((e: any) => e.id);
    } catch (e) {
        Logger.warn(`Concept detection error: ${(e as Error).message}`, { requestId });
        return [];
    }
}

/**
 * Retrieve relevant memories for a query.
 *
 * Implements Hybrid HyDE: generates hypothetical document + uses raw query,
 * searches with both, merges results via Reciprocal Rank Fusion.
 *
 * @param query - Search query
 * @param userId - User ID for RLS
 * @param options - Search options (topK, useHyde, hydeWeight)
 * @param requestId - Request ID for tracing
 */
export async function getRelevantMemories(
    queryInput: string,
    userId: string,
    optionsOrTopK: SearchOptions | number = {},
    requestId?: string,
    profileId?: string,
    projectId?: string
): Promise<CandidateWithScore[]> {
    // Handle legacy signature (topK as number)
    const options: SearchOptions = typeof optionsOrTopK === "number"
        ? { topK: optionsOrTopK }
        : optionsOrTopK;

    const {
        topK = 20,
        fast = false,
        confidenceThreshold,
        mmrLambda = 0.5,
        recentTopics,
        conversationWindow,
        edgeFunction,
        excludePlatforms,
        queryType,
    } = options;

    // Technical queries: skip HyDE (hallucinates code entities), boost BM25
    // Auto-detect when client doesn't pass queryType (test mode bypasses skip intent classifier)
    const TECH_SIGNAL_RE = /\b(function|class|interface|middleware|schema|migration|deploy|refactor|debug|endpoint|api|database|index|query|cache|redis|docker|kubernetes|helm|terraform|pipeline|ci.?cd|connection.?pool|sharding|jwt|oauth|ssl|tls|grpc|websocket|caching|session|rate.?limit\w*|auth|payment|dedup\w*|idempoten\w*|retry|backoff|throttl\w*|batch|queue|webhook|transaction|ledger|stripe|error.?handl\w*|failover|rollback|replicat\w*|jsonb|metadata|column|field|table|primary.?key|uuid|auto.?increment|status.?code|http|latency|timeout|pool\w*|config\w*|yaml|json|env\w*|secret|token|certificate|dns|cdn|load.?balanc\w*|nginx|postgres\w*|mongo\w*|sql\w*)\b/i;
    const isTechnical = queryType === 'technical' || (!queryType && TECH_SIGNAL_RE.test(queryInput));
    let useHyde = options.useHyde ?? true;
    let hydeWeight = options.hydeWeight ?? 0.6;
    if (isTechnical) {
        useHyde = false;
        hydeWeight = 0.0;
        Logger.info(`Technical query detected${queryType ? ' (client)' : ' (auto)'} — HyDE disabled, BM25 boosted`, { requestId });
    }

    // Build cost attribution context once, pass to all clients
    const costContext: ClientContext = { userId, edgeFunction };

    // MVP: profileId = userId (1:1). Future: multi-profile adds junction table.
    const resolvedProfileId = profileId || userId;

    // Mutable query — may be enriched by coreference resolution
    let query = queryInput;

    // Vector search retrieval pool — always fetch at least 20 candidates for reranking,
    // even if client requests fewer items back. More candidates = better reranking quality.
    const vectorSearchCount = Math.max(topK, 20);

    // Initialize clients lazily
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const hfApiKey = Deno.env.get("HUGGINGFACE_API_KEY")!;
    const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");  // Optional for HyDE

    if (!supabaseUrl || !supabaseServiceKey || !hfApiKey) {
        throw new Error("Missing required environment variables");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const hfClient = new HuggingFaceClient(hfApiKey, costContext);

    // ========================================================================
    // STEP 0: Preference Query Router (0ms regex, before any embedding)
    // Short-circuits the entire vector pipeline for "what is my favorite X?"
    // ========================================================================
    const prefCategory = detectPreferenceQuery(query);
    if (prefCategory) {
        Logger.info(`Preference router activated: category="${prefCategory}"`, { requestId });
        const prefResults = await lookupPreferencesAsCandidates(supabase, userId, prefCategory, requestId, resolvedProfileId, projectId);
        if (prefResults.length > 0) {
            Logger.info(`Preference router: returning ${prefResults.length} results (short-circuit)`, { requestId });
            return prefResults;
        }
        Logger.info("Preference router: no preferences found, falling through to vector pipeline", { requestId });
    }

    // ========================================================================
    // STEP 0.3: Coreference Resolution (implicit query enrichment)
    // Resolves "it", "that", "the other one" using conversation window.
    // ========================================================================
    if (conversationWindow && conversationWindow.length > 0 && anthropicApiKey && !fast) {
        const corefStart = performance.now();
        const resolvedQuery = await resolveImplicitQuery(query, conversationWindow, anthropicApiKey, requestId, costContext);
        const corefMs = Math.round(performance.now() - corefStart);
        Logger.info(`Coreference resolution: ${corefMs}ms`, { requestId });
        if (resolvedQuery) {
            query = resolvedQuery;
        }
    }

    Logger.info("Starting memory retrieval", {
        requestId,
        queryLength: query.length,
        useHyde,
        hydeWeight
    });

    // ========================================================================
    // STEP 0.5: Query Decomposition (multi-hop/compound queries)
    // If the query contains comparison/multi-hop signals, decompose into
    // sub-queries, run parallel retrievals, and merge results.
    // ========================================================================
    if (!fast && anthropicApiKey && !(options as any)._skipDecomposition) {
        const decompStart = performance.now();
        const decomposition = await decomposeQuery(query, anthropicApiKey, requestId, costContext);
        const decompMs = Math.round(performance.now() - decompStart);
        Logger.info(`Query decomposition: ${decompMs}ms`, { requestId });
        if (decomposition && decomposition.subQueries.length >= 2) {
            // Run parallel retrievals for each sub-query (without decomposition to avoid recursion)
            const subOptions: SearchOptions = {
                topK: Math.max(topK, 10),
                useHyde,
                hydeWeight,
                fast: false,
                confidenceThreshold,
                mmrLambda,
                // No recentTopics or decomposition for sub-queries
            };

            const subResults = await Promise.all(
                decomposition.subQueries.map(sq =>
                    getRelevantMemories(sq, userId, { ...subOptions, _skipDecomposition: true } as any, requestId, profileId)
                )
            );

            // Merge sub-query results via RRF
            const rankedLists = subResults
                .filter(r => r.length > 0)
                .map((results, i) => ({
                    results: results as Candidate[],
                    weight: 1.0 / decomposition.subQueries.length,
                }));

            if (rankedLists.length > 0) {
                const fused = reciprocalRankFusion(rankedLists, 60, topK * 2);
                const merged: CandidateWithScore[] = fused.map(fr => ({
                    ...(fr.item as CandidateWithScore),
                    rrf_score: fr.rrf_score,
                    rerank_score: (fr.item as CandidateWithScore).rerank_score ?? fr.rrf_score,
                }));

                // Dedup, apply platform penalty, slice to topK
                const deduped = deduplicateByContent(merged);
                applyPlatformPenalty(query, deduped, confidenceThreshold, requestId);
                const final = deduped.slice(0, topK);

                Logger.info(`Decomposition merge: ${subResults.map(r => r.length).join('+')} → ${final.length} results`, { requestId });
                return final;
            }
            // If all sub-queries returned empty, fall through to normal pipeline
            Logger.info("Decomposition returned no results, falling through to standard pipeline", { requestId });
        }
    }

    // ========================================================================
    // STEP 1: Generate raw query embedding (always needed)
    // ========================================================================
    // The same question gets the same vector for 30 days (query-vector-cache.ts).
    const cutoff = new Date(Date.now() - QUERY_VECTOR_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const vectorStore: QueryVectorStore = {
        get: async (uid, key) => {
            const { data, error } = await supabase
                .from("query_vector_cache")
                .select("embedding")
                .eq("user_id", uid)
                .eq("query_key", key)
                .gte("created_at", cutoff)
                .maybeSingle();
            if (error) throw new Error(error.message);
            return data?.embedding ?? null;
        },
        put: async (uid, key, vector) => {
            const { error } = await supabase
                .from("query_vector_cache")
                .upsert({ user_id: uid, query_key: key, embedding: vector, created_at: new Date().toISOString() });
            if (error) throw new Error(error.message);
            // Now and then, drop this user's rows that are past their time.
            if (Math.random() < 0.02) {
                await supabase.from("query_vector_cache").delete().eq("user_id", uid).lt("created_at", cutoff);
            }
        },
    };
    const { vector: rawEmbedding, source: queryVectorSource } = await queryVector(
        vectorStore,
        userId,
        query,
        EMBEDDING_MODEL,
        async () => (await hfClient.generateEmbeddings(query, requestId))[0],
    );
    Logger.info("Query vector", { requestId, source: queryVectorSource });
    if (options._capture) options._capture.queryEmbedding = rawEmbedding;

    // ========================================================================
    // FAST PATH: embed → single vector search → BM25 → confidence filter
    // Skips HyDE (2-4s), entity search (100-200ms), reranking (2-4s),
    // graph walk (100-200ms), entity enrichment (50-100ms).
    // Target: <300ms total.
    // ========================================================================
    if (fast) {
        const recallScore = detectRecallIntent(query);
        const isRecallQuery = options.isRecallQuery || recallScore > 0.3;
        Logger.info("Fast path activated", { requestId, isRecallQuery, recallScore: recallScore.toFixed(2) });

        let fastCandidates = await vectorSearch(
            supabase, rawEmbedding, userId, [],
            // A judge downstream wants the whole pool, not the top few by decayed score.
            options._capture?.wantJudgeCandidates ? 50 : Math.max(topK, 10),
            requestId, resolvedProfileId, projectId,
            options._capture?.wantJudgeCandidates ? JUDGE_POOL : undefined
        );

        // Exclude platforms (e.g. claude-code dev noise from keyboard results)
        if (excludePlatforms?.length) {
            const excluded = new Set(excludePlatforms);
            const before = fastCandidates.length;
            fastCandidates = fastCandidates.filter(c => !excluded.has(c.platform || ''));
            if (fastCandidates.length < before) {
                Logger.info(`excludePlatforms filter: ${before} → ${fastCandidates.length}`, { requestId });
            }
        }

        // Speaker filter: weighted approach, not binary exclusion.
        // Pure assistant-only chunks are excluded (no user content).
        // Multi-speaker chunks are kept but penalized later (they contain original
        // conversation content that's valuable, mixed with assistant responses).
        // The echo filter handles deduplication of actual echo content.
        if (options.speakerFilter === 'user') {
            const before = fastCandidates.length;
            fastCandidates = fastCandidates.filter(c => {
                const speakers = c.speakers;
                if (!Array.isArray(speakers)) return false;
                // Exclude assistant-only chunks (no user content at all)
                if (!speakers.includes('user')) return false;
                return true;
            });
            if (fastCandidates.length < before) {
                Logger.info(`speakerFilter 'user' (exclude assistant-only): ${before} → ${fastCandidates.length}`, { requestId });
            }
        } else if (options.speakerFilter) {
            const before = fastCandidates.length;
            fastCandidates = fastCandidates.filter(c => {
                const speakers = c.speakers;
                return Array.isArray(speakers) && speakers.includes(options.speakerFilter);
            });
            if (fastCandidates.length < before) {
                Logger.info(`speakerFilter '${options.speakerFilter}': ${before} → ${fastCandidates.length}`, { requestId });
            }
        }

        // The echo filter drops a candidate that contains most of the question's
        // words. That is what a good answer does: "What were the three natural
        // predators … the possum has?" lost its own answer here (2026-11-15).
        // When a judge reads the candidates it tells an answer from a repeat of
        // the question, so the filter is skipped; exact repeats are removed later.
        const echoFiltered = options._capture?.wantJudgeCandidates
            ? fastCandidates
            : filterQueryEchoes(query, fastCandidates, isRecallQuery);

        const scored: CandidateWithScore[] = echoFiltered.map(c => ({
            ...c,
            rerank_score: c.gravity_score ?? 0.5,
        }));
        const boosted = applyBm25Boost(query, scored, isTechnical ? 0.5 : 0.3);
        const gravityBoosted = applyGravityBoost(boosted);

        // ── Scoring penalties (applied before quality penalties) ────────────
        // Multi-speaker penalty REMOVED: with full-context chunking, assistant
        // content is properly paired with user questions in sliding window chunks.
        // The echo filter handles recall-attempt echoes; multi-speaker chunks
        // containing original answers (e.g., "Thalia Mara") must surface at
        // full weight for cross-platform recall to work.
        for (const c of gravityBoosted) {
            // is_question penalty: demote questions (which are often recall attempts
            // or meta-queries). But DON'T hard-filter — questions containing specific
            // entity names are valuable for recall.
            if ((c as any).is_question) {
                c.rerank_score *= isRecallQuery ? 0.5 : 0.7;
            }
        }

        // Apply quality penalties (fast path gets them too)
        const penalized = applyQualityPenalties(gravityBoosted, { query, requestId });

        // ── Pipeline stage diagnostics (helps debug empty result issues) ──
        const diagThreshold = fastPathThreshold(confidenceThreshold);
        const afterThreshold = penalized.filter(c => c.rerank_score >= diagThreshold).length;
        const stageDiag = {
            afterVectorSearch: fastCandidates.length,
            afterEchoFilter: echoFiltered.length,
            afterScoring: scored.length,
            afterPenalties: penalized.length,
            afterThreshold,
            threshold: diagThreshold,
            topPenaltyScores: penalized.slice(0, 5).map(c => c.rerank_score?.toFixed(4)),
        };
        Logger.info("Fast path stages", { requestId, ...stageDiag });
        if (options._diagnostics) Object.assign(options._diagnostics, stageDiag);
        // Candidates that survived the hard filters (bare questions, polluted
        // items), for a caller that judges relevance itself.
        if (options._capture?.wantJudgeCandidates) options._capture.judgeCandidates = [...penalized];
        // The user's own short messages the search met, before the filters
        // above drop the bare questions among them: the judge is shown the
        // replies that followed (see reply-lane.ts).
        if (options._capture?.wantJudgeCandidates) options._capture.shortPrompts = shortPrompts(fastCandidates, query);

        // ── Gap 4: Structured decision entity lookup for technical queries ──
        // Decision entities have exact values (e.g., "connection pool = 20") that
        // semantic search can't find because the value lives in entity metadata,
        // not in conversation text. Inject as high-priority synthetic candidates.
        if (isTechnical) {
            try {
                const { data: decisions } = await supabase.rpc('search_decision_entities', {
                    p_query: query,
                    p_user_id: userId,
                    p_limit: 3,
                });
                if (decisions && decisions.length > 0) {
                    const decisionCandidates: CandidateWithScore[] = decisions
                        .filter((d: any) => d.relevance >= 0.25)
                        .map((d: any) => {
                            const meta = d.metadata || {};
                            const parts = [`DECISION: ${meta.decision || d.entity_text}`];
                            if (meta.value) parts.push(`Value: ${meta.value}`);
                            if (meta.rationale) parts.push(`Rationale: ${meta.rationale}`);
                            if (meta.alternatives?.length) parts.push(`Alternatives rejected: ${meta.alternatives.join(', ')}`);
                            if (meta.constraints?.length) parts.push(`Constraints: ${meta.constraints.join(', ')}`);
                            return {
                                id: d.id,
                                content: parts.join('\n'),
                                gravity_score: 2.0, // High priority — structured facts outrank fuzzy matches
                                rerank_score: 0.85 + (d.relevance * 0.15), // 0.85-1.0 range
                                platform: 'decision_entity',
                                entity_boost: true,
                            } as CandidateWithScore;
                        });
                    Logger.info(`Decision entities injected: ${decisionCandidates.length} (from ${decisions.length} matches)`, { requestId });
                    // Prepend decisions — they should appear first
                    penalized.unshift(...decisionCandidates);
                }
            } catch (decErr) {
                Logger.warn(`Decision entity lookup failed: ${(decErr as Error).message}`, { requestId });
            }
        }

        // Fast path uses gravity_score directly (range ~0.2-0.7), not reranked
        // scores (0-1). After quality penalties, good results typically score
        // 0.15-0.35. Use a lower default threshold to avoid filtering everything.
        // The caller's bar is on the reranked scale; fast-threshold.ts converts it.
        const threshold = fastPathThreshold(confidenceThreshold);
        const filtered = penalized
            .filter(c => c.rerank_score >= threshold)
            .slice(0, topK);

        Logger.info("Fast path complete", {
            requestId,
            candidates: fastCandidates.length,
            returned: filtered.length,
            threshold,
            decisionsInjected: isTechnical,
        });

        return filtered;
    }

    // ========================================================================
    // STEP 2: PARALLEL - Entity search + HyDE generation + Concept detection
    // ========================================================================
    // Recall intent detection for full path (tightens echo filtering)
    const fullPathRecallScore = detectRecallIntent(query);
    const fullPathIsRecall = options.isRecallQuery || fullPathRecallScore > 0.3;
    if (fullPathIsRecall) {
        Logger.info(`Recall query detected (score=${fullPathRecallScore.toFixed(2)}) — tightening echo filter`, { requestId });
    }

    // Enrich entity search query with recent topics for vague/implicit queries
    const entitySearchQuery = recentTopics && recentTopics.length > 0
        ? query + ' ' + recentTopics.join(' ')
        : query;
    if (recentTopics && recentTopics.length > 0) {
        Logger.info(`Recent topic enrichment: "${query}" + [${recentTopics.join(', ')}]`, { requestId });
    }

    // Load dynamic synonyms from entity co-occurrences (parallel with other init)
    const dynamicSynonyms = await loadDynamicSynonyms(supabase, userId, requestId);

    const [entityResult, hydeResult, conceptEntityIds, emotionKeywordResults, keywordResults] = await Promise.all([
        searchEntities(supabase, rawEmbedding, userId, entitySearchQuery, requestId, resolvedProfileId, dynamicSynonyms, projectId),
        useHyde && anthropicApiKey
            ? generateHyDEWithFallback(query, anthropicApiKey, requestId, costContext)
            : Promise.resolve({ hydeDoc: null, usedHyde: false }),
        detectConceptEntities(supabase, query, userId, requestId, resolvedProfileId, projectId),
        searchByEmotionKeywords(supabase, query, userId, requestId, resolvedProfileId, projectId),
        searchByKeywords(supabase, query, userId, requestId, resolvedProfileId)
    ]);

    const { ids: embeddingEntityIds, entities } = entityResult;
    const { hydeDoc, usedHyde } = hydeResult;

    // Merge concept entity IDs into boost set (deduped)
    const boostEntityIdSet = new Set([...embeddingEntityIds, ...conceptEntityIds]);

    // When query mentions a platform name (e.g. "Gemini"), exclude entities whose
    // text matches the platform name — they're filters, not topics. Otherwise
    // "Gemini" entity (87 mentions, all claude-code dev talk) dominates the boost
    // and drowns out the actual topic entities like "Walter Payton".
    const queryTargetPlatform = extractPlatformMention(query);
    if (queryTargetPlatform) {
        const platformNames = new Set([queryTargetPlatform, queryTargetPlatform.replace('-', ' ')]);
        for (const entity of entities) {
            const entityText = ((entity as any).entity_text || '').toLowerCase();
            if (platformNames.has(entityText)) {
                boostEntityIdSet.delete(entity.id);
            }
        }
        if (boostEntityIdSet.size < embeddingEntityIds.length + conceptEntityIds.length) {
            Logger.info(`Excluded platform entity from boost (target="${queryTargetPlatform}")`, { requestId });
        }
    }

    const boostEntityIds = Array.from(boostEntityIdSet);

    // ========================================================================
    // STEP 2b: Graph Walk (if entities found)
    // Traverse entity_relationships to find conceptually related chat_turns
    // ========================================================================
    let graphResults: Candidate[] = [];
    if (boostEntityIds.length > 0) {
        try {
            const { data, error } = await supabase.rpc('graph_walk_from_entities', {
                p_entity_ids: boostEntityIds,
                p_user_id: userId,
                p_max_results: vectorSearchCount,
                p_max_depth: 3,
                p_max_intermediate: 20,
                p_profile_id: resolvedProfileId,
                p_project_id: projectId || null
            });
            if (error) {
                Logger.warn("Graph walk RPC failed", { requestId, error: error.message });
            } else if (data && data.length > 0) {
                graphResults = data.map((item: any) => ({
                    id: item.chat_turn_id,
                    content: item.content,
                    contextual_content: item.contextual_content || undefined,
                    gravity_score: item.relationship_strength,
                    entity_boost: true
                }));
                Logger.info(`Graph walk: ${graphResults.length} results from entity traversal`, { requestId });
            }
        } catch (e) {
            Logger.warn(`Graph walk error: ${(e as Error).message}`, { requestId });
        }
    }

    // ========================================================================
    // STEP 3: Adaptive Short-Circuit Check
    // If high-confidence entity match, skip HyDE and use raw query only
    // ========================================================================
    // Exclude platform-name entities from confidence check — they shouldn't
    // trigger the HyDE short-circuit (platform = filter, not topic)
    const platformNames = queryTargetPlatform
        ? new Set([queryTargetPlatform, queryTargetPlatform.replace('-', ' ')])
        : new Set<string>();
    const topicEntities = entities.filter((e: any) =>
        !platformNames.has(((e as any).entity_text || '').toLowerCase())
    );
    const entityConfidences = topicEntities.map((e: any) => ({
        confidence: e.similarity || 0,
        entity_type: e.entity_type
    }));

    if (shouldSkipHyDE(entityConfidences, 0.85)) {
        Logger.info("Short-circuiting HyDE: high-confidence entity match", {
            requestId,
            topEntityConfidence: entityConfidences[0]?.confidence
        });

        // Single vector search with raw query + graph results
        const vectorCandidates = await vectorSearch(
            supabase, rawEmbedding, userId, boostEntityIds, vectorSearchCount, requestId, resolvedProfileId, projectId
        );

        // Merge vector + graph candidates, dedup by id
        const seen = new Set<string>();
        const candidates: Candidate[] = [];
        for (const c of [...vectorCandidates, ...graphResults]) {
            if (!seen.has(c.id)) {
                seen.add(c.id);
                candidates.push(c);
            }
        }

        const scFiltered = filterQueryEchoes(query, candidates, fullPathIsRecall);
        let shortCircuitResults = await rerankAndFilter(query, scFiltered, hfClient, requestId, topK, confidenceThreshold ?? 0.4, isTechnical);

        // Apply quality penalties AFTER reranking, BEFORE MMR
        shortCircuitResults = applyQualityPenalties(shortCircuitResults, { query, requestId });

        // Content dedup → MMR → Keyword boost
        shortCircuitResults = deduplicateByContent(shortCircuitResults);
        if (shortCircuitResults.length > 1) {
            shortCircuitResults = applyServerMMR(shortCircuitResults, { lambda: mmrLambda, maxResults: topK, requestId });
            shortCircuitResults = applyPostMMRKeywordBoost(query, shortCircuitResults);
        }

        applyPlatformPenalty(query, shortCircuitResults, confidenceThreshold, requestId);

        // Platform-filtered rescue for short-circuit path
        if (shortCircuitResults.length === 0 && queryTargetPlatform) {
            Logger.info(`Platform rescue (SC): searching within "${queryTargetPlatform}" only`, { requestId });
            const { data: rescueData, error: rescueError } = await supabase
                .rpc("match_messages_with_gravity", {
                    query_embedding: rawEmbedding,
                    match_threshold: 0.35,
                    match_count: topK,
                    exclude_recent_seconds: 120,
                    p_user_id: userId,
                    boost_entity_ids: boostEntityIds,
                    p_profile_id: resolvedProfileId,
                    p_platform: queryTargetPlatform,
                    p_project_id: projectId || null,
                    p_candidate_pool: 50,
                });
            if (!rescueError && rescueData && rescueData.length > 0) {
                const rescueCandidates = rescueData as Candidate[];
                const rescueFiltered = filterQueryEchoes(query, rescueCandidates, fullPathIsRecall);
                const rescueResults = await rerankAndFilter(query, rescueFiltered, hfClient, requestId, topK, confidenceThreshold ?? 0.4, isTechnical);
                shortCircuitResults.push(...rescueResults);
                Logger.info(`Platform rescue (SC): recovered ${rescueResults.length} items`, { requestId });
            }
        }

        await enrichWithEntities(supabase, shortCircuitResults, requestId);
        return shortCircuitResults;
    }

    // ========================================================================
    // STEP 4: PARALLEL Vector Search (HyDE + Raw)
    // ========================================================================
    let hydeEmbedding: number[] | null = null;

    if (usedHyde && hydeDoc) {
        // Generate HyDE embedding
        hydeEmbedding = (await hfClient.generateEmbeddings(hydeDoc, requestId))[0];

        // HyDE confidence gate: if HyDE embedding drifted too far from raw query,
        // discard it to prevent hallucination-driven retrieval.
        // Cosine similarity threshold: 0.3 (very lenient — only catches wild hallucinations)
        const dotProduct = rawEmbedding.reduce((sum, v, i) => sum + v * (hydeEmbedding![i] || 0), 0);
        const magRaw = Math.sqrt(rawEmbedding.reduce((sum, v) => sum + v * v, 0));
        const magHyde = Math.sqrt(hydeEmbedding.reduce((sum, v) => sum + v * v, 0));
        const cosineSim = magRaw > 0 && magHyde > 0 ? dotProduct / (magRaw * magHyde) : 0;

        if (cosineSim < 0.3) {
            Logger.warn(`HyDE confidence gate: discarding HyDE (similarity=${cosineSim.toFixed(3)} < 0.3)`, { requestId });
            hydeEmbedding = null;
        } else {
            Logger.info(`HyDE confidence: similarity=${cosineSim.toFixed(3)} (OK)`, { requestId });
        }
    }

    // Parallel vector searches
    const searchPromises: Promise<Candidate[]>[] = [
        vectorSearch(supabase, rawEmbedding, userId, boostEntityIds, vectorSearchCount, requestId, resolvedProfileId, projectId)
    ];

    if (hydeEmbedding) {
        searchPromises.push(
            vectorSearch(supabase, hydeEmbedding, userId, boostEntityIds, vectorSearchCount, requestId, resolvedProfileId, projectId)
        );
    }

    const searchResults = await Promise.all(searchPromises);
    const rawResults = searchResults[0];
    const hydeResults = searchResults[1] || [];

    // ========================================================================
    // STEP 5: RRF Merge (HyDE + Raw + Graph + Emotion Keywords)
    // ========================================================================
    let candidates: Candidate[];

    // Emotion keyword results get a small RRF weight when present
    const hasEmotionResults = emotionKeywordResults.length > 0;
    const emotionWeight = hasEmotionResults ? 0.15 : 0;

    if (hydeResults.length > 0) {
        if (graphResults.length > 0) {
            // N-way RRF merge via reciprocalRankFusion()
            // Base weights: HyDE 0.48, Raw 0.32, Graph 0.20
            // With emotion: all weights scaled down proportionally to make room for 0.15
            const totalNonEmotionWeight = 1.0 - emotionWeight;
            const graphWeight = 0.2 * totalNonEmotionWeight;
            const adjustedHydeWeight = hydeWeight * (1 - 0.2) * totalNonEmotionWeight;
            const adjustedRawWeight = (1 - hydeWeight) * (1 - 0.2) * totalNonEmotionWeight;

            // Sort graph results by gravity_score descending for proper RRF ranking
            const sortedGraph = [...graphResults].sort(
                (a, b) => (b.gravity_score ?? 0) - (a.gravity_score ?? 0)
            );

            const rrfLists: { results: Candidate[]; weight: number }[] = [
                { results: hydeResults, weight: adjustedHydeWeight },
                { results: rawResults, weight: adjustedRawWeight },
                { results: sortedGraph, weight: graphWeight },
            ];
            if (hasEmotionResults) {
                rrfLists.push({ results: emotionKeywordResults, weight: emotionWeight });
            }

            const fusedResults = reciprocalRankFusion(rrfLists, 60, vectorSearchCount);

            candidates = fusedResults.map(fr => ({
                ...fr.item,
                rrf_score: fr.rrf_score,
            }));

            Logger.info(`${hasEmotionResults ? '4' : '3'}-way RRF merge: HyDE + Raw + Graph${hasEmotionResults ? ' + Emotion' : ''}`, {
                requestId,
                hydeCount: hydeResults.length,
                rawCount: rawResults.length,
                graphCount: graphResults.length,
                emotionCount: emotionKeywordResults.length,
                mergedCount: candidates.length
            });
        } else {
            candidates = mergeHydeAndRawResults(hydeResults, rawResults, hydeWeight, requestId);
            Logger.info("Merged HyDE and raw results", {
                requestId,
                hydeCount: hydeResults.length,
                rawCount: rawResults.length,
                mergedCount: candidates.length
            });
        }
    } else {
        candidates = fallbackToRawResults(rawResults, requestId);

        // Even without HyDE, RRF with graph + emotion results
        if (graphResults.length > 0 || hasEmotionResults) {
            const rrfLists: { results: Candidate[]; weight: number }[] = [
                { results: candidates, weight: hasEmotionResults ? 0.7 : 0.8 },
            ];
            if (graphResults.length > 0) {
                const sortedGraph = [...graphResults].sort(
                    (a, b) => (b.gravity_score ?? 0) - (a.gravity_score ?? 0)
                );
                rrfLists.push({ results: sortedGraph, weight: hasEmotionResults ? 0.15 : 0.2 });
            }
            if (hasEmotionResults) {
                rrfLists.push({ results: emotionKeywordResults, weight: 0.15 });
            }
            const fusedResults = reciprocalRankFusion(rrfLists, 60, vectorSearchCount);
            candidates = fusedResults.map(fr => ({
                ...fr.item,
                rrf_score: fr.rrf_score,
            }));
            Logger.info(`${rrfLists.length}-way RRF merge: Raw${graphResults.length > 0 ? ' + Graph' : ''}${hasEmotionResults ? ' + Emotion' : ''}`, {
                requestId,
                rawCount: rawResults.length,
                graphCount: graphResults.length,
                emotionCount: emotionKeywordResults.length,
                mergedCount: candidates.length
            });
        }
    }

    // ========================================================================
    // STEP 5b: Entity Timeline Guarantee
    // For each entity in the results, ensure the newest chat_turn mentioning it
    // is in the candidate pool. Prevents semantic search bias toward rich/long
    // content from hiding short factual corrections (the "Jerry problem").
    // ========================================================================
    if (boostEntityIds.length > 0) {
        try {
            const existingTurnIds = candidates.map(c => c.id).filter(Boolean);
            const { data: newestTurns, error: timelineError } = await supabase
                .rpc("get_newest_turns_for_entities", {
                    p_entity_ids: boostEntityIds,
                    p_user_id: userId,
                    p_exclude_turn_ids: existingTurnIds,
                    p_max_per_entity: 1,
                    p_profile_id: resolvedProfileId,
                    p_project_id: projectId || null
                });

            if (timelineError) {
                Logger.warn("Entity timeline guarantee RPC failed", {
                    requestId,
                    error: timelineError.message
                });
            } else if (newestTurns && newestTurns.length > 0) {
                // Add newest entity mentions as candidates with entity_boost flag
                const seenIds = new Set(candidates.map(c => c.id));
                let injected = 0;
                for (const turn of newestTurns) {
                    if (!seenIds.has(turn.chat_turn_id)) {
                        seenIds.add(turn.chat_turn_id);
                        candidates.push({
                            id: turn.chat_turn_id,
                            content: turn.content,
                            contextual_content: turn.contextual_content || undefined,
                            entity_boost: true,
                            // Tag with entity data for client-side recency resolution
                            entity_timeline: {
                                entity_id: turn.entity_id,
                                canonical_name: turn.canonical_name,
                                entity_type: turn.entity_type,
                                created_at: turn.created_at
                            }
                        } as any);
                        injected++;
                    }
                }
                if (injected > 0) {
                    Logger.info(`Entity timeline: injected ${injected} newest mentions into candidate pool`, {
                        requestId,
                        entities: newestTurns.map((t: any) => t.canonical_name).join(", ")
                    });
                }
            }
        } catch (e) {
            Logger.warn(`Entity timeline guarantee error: ${(e as Error).message}`, { requestId });
        }
    }

    // ========================================================================
    // STEP 5c: Exclude platforms (e.g. claude-code dev noise from keyboard)
    // ========================================================================
    if (excludePlatforms?.length) {
        const excluded = new Set(excludePlatforms);
        const before = candidates.length;
        candidates = candidates.filter(c => !excluded.has(c.platform || ''));
        if (candidates.length < before) {
            Logger.info(`excludePlatforms filter: ${before} → ${candidates.length}`, { requestId });
        }
    }

    // ========================================================================
    // STEP 5c-ii: Speaker filter (weighted, not binary exclusion)
    // Excludes assistant-only chunks. Multi-speaker kept but penalized later.
    // ========================================================================
    if (options.speakerFilter === 'user') {
        const before = candidates.length;
        candidates = candidates.filter(c => {
            const speakers = (c as any).speakers;
            if (!Array.isArray(speakers)) return false;
            return speakers.includes('user'); // keep anything with user content
        });
        if (candidates.length < before) {
            Logger.info(`speakerFilter 'user' (exclude assistant-only): ${before} → ${candidates.length}`, { requestId });
        }
    } else if (options.speakerFilter) {
        const before = candidates.length;
        candidates = candidates.filter(c => {
            const speakers = (c as any).speakers;
            return Array.isArray(speakers) && speakers.includes(options.speakerFilter);
        });
        if (candidates.length < before) {
            Logger.info(`speakerFilter '${options.speakerFilter}': ${before} → ${candidates.length}`, { requestId });
        }
    }

    // ========================================================================
    // STEP 5d: Filter self-referential query echoes
    // Short content that just repeats the search query provides no new info
    // ========================================================================
    const echoFiltered = filterQueryEchoes(query, candidates, fullPathIsRecall);
    if (echoFiltered.length < candidates.length) {
        Logger.info(`Query echo filter: removed ${candidates.length - echoFiltered.length} echo candidates`, { requestId });
    }

    // ========================================================================
    // STEP 6: Rerank, BM25 Boost, Confidence Filter
    // ========================================================================
    let results = await rerankAndFilter(query, echoFiltered, hfClient, requestId, topK, confidenceThreshold ?? 0.4, isTechnical);

    // ========================================================================
    // STEP 6b: Quality penalties — AFTER reranking, BEFORE platform penalty
    // Deflection, meta-conversation, diagnostic, echo, bare question,
    // recursion guard, recency multiplier
    // ========================================================================
    results = applyQualityPenalties(results, { query, requestId });

    // ========================================================================
    // STEP 6c: Content dedup → MMR → Keyword boost
    // ========================================================================
    results = deduplicateByContent(results);
    if (results.length > 1) {
        results = applyServerMMR(results, { lambda: mmrLambda, maxResults: topK, requestId });
        results = applyPostMMRKeywordBoost(query, results);
    }

    // ========================================================================
    // STEP 6d: Platform-mismatch penalty (Gap 3) — AFTER MMR
    // ========================================================================
    applyPlatformPenalty(query, results, confidenceThreshold, requestId);

    // ========================================================================
    // STEP 6d: Platform-filtered rescue search
    // When penalty killed all results but user explicitly asked about a platform,
    // do a second vector search filtered to that platform only.
    // ========================================================================
    if (results.length === 0 && queryTargetPlatform) {
        Logger.info(`Platform rescue: penalty killed all results, searching within "${queryTargetPlatform}" only`, { requestId });
        const { data: rescueData, error: rescueError } = await supabase
            .rpc("match_messages_with_gravity", {
                query_embedding: rawEmbedding,
                match_threshold: 0.35,  // Lower threshold for rescue
                match_count: topK,
                exclude_recent_seconds: 120,
                p_user_id: userId,
                boost_entity_ids: boostEntityIds,
                p_profile_id: resolvedProfileId,
                p_platform: queryTargetPlatform,
                p_project_id: projectId || null,
                p_candidate_pool: 50,
            });
        if (!rescueError && rescueData && rescueData.length > 0) {
            const rescueCandidates = rescueData as Candidate[];
            const rescueFiltered = filterQueryEchoes(query, rescueCandidates, fullPathIsRecall);
            const rescueResults = await rerankAndFilter(query, rescueFiltered, hfClient, requestId, topK, confidenceThreshold ?? 0.4, isTechnical);
            results.push(...rescueResults);
            Logger.info(`Platform rescue: recovered ${rescueResults.length} items from "${queryTargetPlatform}"`, { requestId });
        }
    }

    // ========================================================================
    // STEP 6e: Keyword-match fill-only guarantee (precision-gated)
    // Strong co-occurrence user-turn keyword matches (from searchByKeywords) fill
    // EMPTY result slots when the pipeline is starved (returned < topK) — exactly the
    // buried-evidence case. Fill-only: a full healthy result set injects nothing, so
    // already-good categories are untouched. Precision (user-turn + co-occurrence)
    // means synthesis/preference queries produce no strong matches → no injection.
    // ========================================================================
    if (keywordResults.length > 0) {
        const budget = Math.max(0, topK - results.length);
        if (budget > 0) {
            const present = new Set(results.map(r => r.id));
            const kwToAdd = keywordResults
                .filter(k => k.id && !present.has(k.id))
                .slice(0, budget);
            for (const k of kwToAdd) {
                (k as CandidateWithScore).rerank_score = (k as any).rerank_score ?? 0.5;
            }
            if (kwToAdd.length > 0) {
                results = [...results, ...kwToAdd];
                if ((options as any)._diagnostics) {
                    (options as any)._diagnostics.keywordGuarantee = kwToAdd.length;
                }
                Logger.info(`Keyword guarantee: filled ${kwToAdd.length} strong user-turn matches`, { requestId });
            }
        }
    }

    // ========================================================================
    // STEP 7: Enrich results with entity canonical names
    // Enables client-side recency resolution to use server entity data
    // instead of fragile regex extraction.
    // ========================================================================
    await enrichWithEntities(supabase, results, requestId);

    return results;
}

/**
 * Enrich results with entity canonical names from entity_mentions.
 * Adds an `entities` array to each result for client-side recency resolution.
 * Mutates results in-place.
 */
async function enrichWithEntities(
    supabase: any,
    results: CandidateWithScore[],
    requestId?: string
): Promise<void> {
    if (results.length === 0) return;

    const turnIds = results.map(r => r.id).filter(Boolean);
    if (turnIds.length === 0) return;

    try {
        // Batch query: get all entity mentions for these chat_turns
        const { data: mentions, error } = await supabase
            .from("entity_mentions")
            .select("chat_turn_id, entity_id, entities!inner(canonical_name, entity_type)")
            .in("chat_turn_id", turnIds);

        if (error) {
            Logger.warn("Entity enrichment query failed", { requestId, error: error.message });
            return;
        }

        if (!mentions || mentions.length === 0) return;

        // Build lookup: chat_turn_id -> [{canonical_name, entity_type}]
        const entityMap = new Map<string, Array<{canonical_name: string; entity_type: string}>>();
        for (const m of mentions) {
            const turnId = m.chat_turn_id;
            if (!entityMap.has(turnId)) entityMap.set(turnId, []);
            const entityData = m.entities;
            if (entityData) {
                entityMap.get(turnId)!.push({
                    canonical_name: entityData.canonical_name,
                    entity_type: entityData.entity_type
                });
            }
        }

        // Attach to results (also check entity_timeline from B1 injection)
        let enriched = 0;
        for (const result of results) {
            const entities = entityMap.get(result.id) || [];
            // Also include entity_timeline data from B1 injection if present
            const timeline = (result as any).entity_timeline;
            if (timeline?.canonical_name) {
                const already = entities.some(e => e.canonical_name === timeline.canonical_name);
                if (!already) {
                    entities.push({
                        canonical_name: timeline.canonical_name,
                        entity_type: timeline.entity_type
                    });
                }
            }
            if (entities.length > 0) {
                (result as any).entities = entities;
                enriched++;
            }
        }

        if (enriched > 0) {
            Logger.info(`Entity enrichment: ${enriched}/${results.length} results tagged with entities`, { requestId });
        }
    } catch (e) {
        Logger.warn(`Entity enrichment error: ${(e as Error).message}`, { requestId });
    }
}

/**
 * Rerank candidates and apply final filtering
 */
async function rerankAndFilter(
    query: string,
    candidates: Candidate[],
    hfClient: HuggingFaceClient,
    requestId?: string,
    returnCount: number = 5,
    confidenceThreshold: number = 0.4,
    isTechnical: boolean = false
): Promise<CandidateWithScore[]> {
    if (candidates.length === 0) {
        return [];
    }

    // Use contextual_content for reranking when available — richer text
    // gives the cross-encoder more signal for relevance scoring
    const docs = candidates.map((c) => (c as any).contextual_content || c.content);

    // Rerank with graceful fallback
    let ordered: CandidateWithScore[];
    try {
        const rerankResult: HFRerankResponse[] = await hfClient.rerank(query, docs, requestId);
        ordered = rerankResult
            .sort((a, b) => b.score - a.score)
            .map((r) => ({ ...candidates[r.index], rerank_score: r.score }));
    } catch (e) {
        Logger.warn(`Rerank failed, falling back to gravity order: ${e.message}`, { requestId });
        ordered = candidates.map((c) => ({
            ...c,
            rerank_score: c.gravity_score ?? c.rrf_score ?? 0.5,
        }));
    }

    // Apply BM25 + Entity Boost, then Gravity Boost
    const boosted = applyBm25Boost(query, ordered, isTechnical ? 0.5 : 0.3);
    const gravityBoosted = applyGravityBoost(boosted);

    // ── Gap 4: Structured decision entity lookup for technical queries (full path) ──
    if (isTechnical) {
        try {
            const { data: decisions } = await supabase.rpc('search_decision_entities', {
                p_query: query,
                p_user_id: userId,
                p_limit: 3,
            });
            if (decisions && decisions.length > 0) {
                const decisionCandidates: CandidateWithScore[] = decisions
                    .filter((d: any) => d.relevance >= 0.25)
                    .map((d: any) => {
                        const meta = d.metadata || {};
                        const parts = [`DECISION: ${meta.decision || d.entity_text}`];
                        if (meta.value) parts.push(`Value: ${meta.value}`);
                        if (meta.rationale) parts.push(`Rationale: ${meta.rationale}`);
                        if (meta.alternatives?.length) parts.push(`Alternatives rejected: ${meta.alternatives.join(', ')}`);
                        if (meta.constraints?.length) parts.push(`Constraints: ${meta.constraints.join(', ')}`);
                        return {
                            id: d.id,
                            content: parts.join('\n'),
                            gravity_score: 2.0,
                            rerank_score: 0.85 + (d.relevance * 0.15),
                            platform: 'decision_entity',
                            entity_boost: true,
                        } as CandidateWithScore;
                    });
                Logger.info(`Decision entities injected (full path): ${decisionCandidates.length}`, { requestId });
                gravityBoosted.unshift(...decisionCandidates);
            }
        } catch (decErr) {
            Logger.warn(`Decision entity lookup failed: ${(decErr as Error).message}`, { requestId });
        }
    }

    // Confidence filter — uses param (default 0.40, overridable via intent classification)
    const filtered = gravityBoosted.filter((c) => c.rerank_score >= confidenceThreshold);

    Logger.info("Retrieval complete", {
        requestId,
        candidateCount: candidates.length,
        afterRerank: ordered.length,
        afterFilter: filtered.length,
        returning: Math.min(filtered.length, returnCount),
        decisionsInjected: isTechnical,
    });

    return filtered.slice(0, returnCount);
}

/**
 * Simple platform-filtered recency query for temporal+platform fallback.
 * Returns the N most recent chat_turns for a given platform, ordered by created_at DESC.
 * No embeddings, no reranking — pure recency.
 */
export async function getRecentByPlatform(
    platform: string,
    userId: string,
    limit: number = 3,
    profileId?: string
): Promise<CandidateWithScore[]> {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
        .from('chat_turns')
        .select('id, content, contextual_content, platform, speakers, created_at, conversation_id')
        .eq('platform', platform)
        .eq('user_id', userId)
        .not('content', 'is', null)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) throw new Error(`getRecentByPlatform: ${error.message}`);

    Logger.info(`getRecentByPlatform: ${(data || []).length} rows for platform="${platform}"`, {});

    return (data || []).map((row: any, i: number) => ({
        id: row.id,
        content: row.content,
        contextual_content: row.contextual_content,
        platform: row.platform,
        source: row.platform,
        created_at: row.created_at,
        speakers: row.speakers,
        conversation_id: row.conversation_id,
        // Synthetic scores: pass default 0.40 threshold, don't overpower semantic results
        weighted_score: 0.50 - (i * 0.05),
        rrf_score: 0.50 - (i * 0.05),
        rerank_score: 0.50 - (i * 0.05),
        temporal_recency_hit: true,
    }));
}

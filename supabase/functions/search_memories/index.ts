// supabase/functions/search_memories/index.ts
//
// Memory Search API with Hybrid HyDE support
//
// Parameters:
//   - query (required): Search query string
//   - userId (required): User ID for RLS
//   - useHyde (optional): Enable HyDE generation (default: true)
//   - hydeWeight (optional): Weight for HyDE results in RRF merge (default: 0.6)
//   - topK (optional): Number of candidates to retrieve (default: 20)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRelevantMemories, getRecentByPlatform, SearchOptions } from "../_shared/get_relevant_memories.ts";
import { Logger } from "../_shared/utils.ts";
import { checkRateLimit, rateLimitResponse } from "../_shared/rate-limit.ts";
import { securityHeaders } from "../_shared/headers.ts";
import { getUserTier, getTierLimits } from "../_shared/tier-check.ts";
import { resolveUserId } from "../_shared/auth-helpers.ts";
import { cleanResults } from "../_shared/result-cleanup.ts";
import { isEchoOfQuery } from "../_shared/injected-context.ts";
import { isRecallAttempt } from "../_shared/recall-attempts.ts";
import { REPLY_LANE, replyPassages, replyTurnCandidates, type ReplyRow, type ShortPrompt } from "../_shared/reply-lane.ts";
import { KEYWORD_LANE, KEYWORD_TURN_CANDIDATES, keywordPassages, keywordTerms } from "../_shared/keyword-lane.ts";
import { FACT_CANDIDATES, FACT_CANDIDATE_SIMILARITY, FACT_LANE, FACT_WORD_CANDIDATES, FACT_WORD_LANE, factPassages, factTurnCandidates, type FactHit } from "../_shared/memory-facts.ts";
import { saidAtByTurn, turnIdOf, withSaidAt } from "../_shared/said-at.ts";
import { JUDGE_SUBJECT_LABEL_PASSAGES, JUDGE_SUBJECT_PASSAGES, JUDGE_TIME_PASSAGES, SUBJECT_FACT_POOL, TIME_FACT_POOL, TIME_FACT_SIMILARITY, TIME_LANE, addSubjectTurns, namedSubjects, selectTimedTurns, timeIntent, type PoolFact } from "../_shared/time-intent.ts";
import { AnthropicClient } from "../_shared/anthropic-client.ts";
import {
    applyJudgement,
    buildJudgePrompt,
    JUDGE_SECTION_PASSAGES,
    JUDGE_FACT_WORD_PASSAGES,
    judgedTurnResults,
    JUDGE_MAX_TOKENS,
    JUDGE_MODELS,
    askJudges,
    JUDGE_RULE,
    JUDGE_SYSTEM_PROMPT,
    parseJudgeReply,
    mergeJudgements,
    orderByTime,
    TURN_KIND,
    type TurnCandidate,
    turnPassages,
} from "../_shared/section-judge.ts";
import {
    mergeSectionResults,
    SECTION_CANDIDATES,
    SECTION_CANDIDATE_SIMILARITY,
    SIMILARITY_RULE,
    type SectionHit,
    selectSections,
    turnsWantingOutline,
} from "../_shared/turn-sections.ts";
import { cardToResult, type CardRow, pickCards, queryAliasKeys, queryAsksAbout } from "../_shared/memory-cards.ts";

const MAX_CARDS_PER_SEARCH = 2;

/**
 * Decides what is returned besides memory cards.
 *
 * With the judge (the extension's path): the closest whole messages and the
 * closest sections of long messages go to one model call, which keeps the
 * ones that help answer the message (see _shared/section-judge.ts). Age and
 * "importance" play no part. Without the judge, or when it fails: the turn
 * results as scored before, plus sections chosen by similarity.
 *
 * Never fails the search: any error leaves the turn results as they were.
 */
async function withJudge(
    admin: any,
    userId: string,
    queryEmbedding: number[] | undefined,
    query: string,
    turnResults: any[],
    turnCandidates: TurnCandidate[] | undefined,
    projectId: string | undefined,
    requestId: string,
    judge: boolean,
    prompts: ShortPrompt[] = [],
): Promise<any[]> {
    try {
        let sectionCandidates: SectionHit[] = [];
        if (Array.isArray(queryEmbedding) && queryEmbedding.length > 0) {
            const { data, error } = await admin.rpc("match_turn_sections", {
                p_user_id: userId,
                query_embedding: queryEmbedding,
                match_threshold: SECTION_CANDIDATE_SIMILARITY,
                match_count: SECTION_CANDIDATES,
                p_project_id: projectId || null,
                // The judge reads these, so compare every section rather than
                // trust the approximate index (20261223020000).
                ...(judge ? { p_exact: true } : {}),
            });
            if (error) {
                Logger.warn("Section search failed (search continues)", { requestId, error: error.message });
            } else {
                // An earlier asking of this same question is not an answer to it,
                // and neither is the opening of a reply that says nothing was found.
                sectionCandidates = ((data ?? []) as SectionHit[]).filter((h) =>
                    !isEchoOfQuery(h.content, query) &&
                    !(h.kind === "section" && h.section_index === 0 && isRecallAttempt(h, query)));
            }
        }

        const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");
        const judgeTurns = judge && Array.isArray(turnCandidates);
        // Attempts to recall (the user asking what was said, an assistant saying
        // it could not find it) are not memories: see _shared/recall-attempts.ts.
        const cleanedTurns = judgeTurns ? cleanResults(turnCandidates as any[], query) as TurnCandidate[] : [];
        let usableTurns = cleanedTurns.filter((c) => !isRecallAttempt(c, query));
        let recallAttemptsDropped = cleanedTurns.length - usableTurns.length;

        // Keyword lane: messages that contain the question's rarer words join
        // the ones found by meaning. The judge decides; this only finds.
        let keywordTurns: TurnCandidate[] = [];
        const terms = judgeTurns && anthropicKey ? keywordTerms(query) : [];
        if (terms.length > 0) {
            const { data, error } = await admin.rpc("keyword_turn_candidates", {
                p_user_id: userId,
                p_terms: terms,
                p_limit: KEYWORD_TURN_CANDIDATES,
                p_project_id: projectId || null,
                // The user's own message may be flagged as a question and still
                // hold the answer; the judge decides (20261223030000).
                p_include_questions: true,
            });
            if (error) {
                Logger.warn("Keyword search failed (search continues)", { requestId, error: error.message });
            } else {
                const cleaned = cleanResults((data ?? []) as any[], query) as TurnCandidate[];
                keywordTurns = cleaned.filter((c) => !isRecallAttempt(c, query));
                recallAttemptsDropped += cleaned.length - keywordTurns.length;
            }
        }

        // Fact lane: the user's own messages found through a fact written out
        // of them (see _shared/memory-facts.ts). The judge sees the message.
        let factTurns: TurnCandidate[] = [];
        if (judgeTurns && anthropicKey && Array.isArray(queryEmbedding) && queryEmbedding.length > 0) {
            const { data, error } = await admin.rpc("match_memory_facts", {
                p_user_id: userId,
                query_embedding: queryEmbedding,
                match_threshold: FACT_CANDIDATE_SIMILARITY,
                match_count: FACT_CANDIDATES,
                p_project_id: projectId || null,
            });
            if (error) {
                Logger.warn("Fact search failed (search continues)", { requestId, error: error.message });
            } else {
                const cleaned = cleanResults(factTurnCandidates((data ?? []) as FactHit[]) as any[], query) as TurnCandidate[];
                factTurns = cleaned.filter((c) => !isRecallAttempt(c, query));
                recallAttemptsDropped += cleaned.length - factTurns.length;
            }
        }

        // Fact word lane: the same, found by the question's words in the
        // facts, which spell out what a hurried message misspells.
        let factWordTurns: TurnCandidate[] = [];
        if (judgeTurns && anthropicKey && terms.length > 0) {
            const { data, error } = await admin.rpc("keyword_fact_candidates", {
                p_user_id: userId,
                p_terms: terms,
                p_limit: FACT_WORD_CANDIDATES,
                p_project_id: projectId || null,
            });
            if (error) {
                Logger.warn("Fact word search failed (search continues)", { requestId, error: error.message });
            } else {
                const cleaned = cleanResults(factTurnCandidates((data ?? []) as FactHit[]) as any[], query) as TurnCandidate[];
                factWordTurns = cleaned.filter((c) => !isRecallAttempt(c, query));
                recallAttemptsDropped += cleaned.length - factWordTurns.length;
            }
        }

        // Reply lane: the replies that followed the user's own short messages
        // the search met (see _shared/reply-lane.ts). The judge sees the reply.
        let replyTurns: TurnCandidate[] = [];
        if (judgeTurns && anthropicKey && prompts.length > 0) {
            const { data, error } = await admin.rpc("replies_to_turns", {
                p_user_id: userId,
                p_turn_ids: prompts.map((p) => p.id),
                p_project_id: projectId || null,
            });
            if (error) {
                Logger.warn("Reply search failed (search continues)", { requestId, error: error.message });
            } else {
                const cleaned = cleanResults(replyTurnCandidates((data ?? []) as ReplyRow[], prompts) as any[], query) as TurnCandidate[];
                replyTurns = cleaned.filter((c) => !isRecallAttempt(c, query));
                recallAttemptsDropped += cleaned.length - replyTurns.length;
            }
        }

        // Time lane: for a question about the first or latest statement, or
        // about a named month or year, the messages that time points at, from
        // a wider pool of facts (see _shared/time-intent.ts).
        let timeTurns: TurnCandidate[] = [];
        let timeSubjects: string[] = [];
        let subjectTurnsAdded = 0;
        let subjectLabelTurnsAdded = 0;
        const intent = judgeTurns && anthropicKey ? timeIntent(query) : null;
        if (intent && Array.isArray(queryEmbedding) && queryEmbedding.length > 0) {
            const { data, error } = await admin.rpc("nearest_memory_facts", {
                p_user_id: userId,
                query_embedding: queryEmbedding,
                match_threshold: TIME_FACT_SIMILARITY,
                p_pool: TIME_FACT_POOL,
                p_project_id: projectId || null,
            });
            if (error) {
                Logger.warn("Time search failed (search continues)", { requestId, error: error.message });
            } else {
                let picked = selectTimedTurns((data ?? []) as PoolFact[], intent, undefined, { question: query });
                timeSubjects = intent.order ? namedSubjects(query, (data ?? []) as PoolFact[]) : [];
                // A named subject: also the earliest (or newest) messages
                // labelled with it, wherever they sit by closeness of meaning.
                if (timeSubjects.length > 0) {
                    // Twice at once: close in meaning to the question (the floor
                    // of the pool above: by label alone, a subject with many
                    // messages gives its newest ones on any matter), and a few by
                    // label and date alone, for a question that names nothing
                    // but the subject (JUDGE_SUBJECT_LABEL_PASSAGES).
                    const subjectSearch = (floored: boolean) => admin.rpc("memory_facts_on_subjects", {
                        p_user_id: userId,
                        p_subjects: timeSubjects,
                        p_latest: intent.order === "latest",
                        p_limit: SUBJECT_FACT_POOL,
                        p_project_id: projectId || null,
                        ...(floored ? { query_embedding: queryEmbedding, match_threshold: TIME_FACT_SIMILARITY } : {}),
                    });
                    const [{ data: onSubject, error: subjectError }, { data: byLabel, error: labelError }] = await Promise.all([subjectSearch(true), subjectSearch(false)]);
                    const before = picked.length;
                    if (subjectError) {
                        Logger.warn("Subject search failed (search continues)", { requestId, error: subjectError.message });
                    } else {
                        picked = addSubjectTurns(picked, (onSubject ?? []) as PoolFact[], intent);
                    }
                    if (labelError) {
                        Logger.warn("Subject search by label alone failed (search continues)", { requestId, error: labelError.message });
                    } else {
                        const beforeLabel = picked.length;
                        picked = addSubjectTurns(picked, (byLabel ?? []) as PoolFact[], intent, JUDGE_SUBJECT_LABEL_PASSAGES);
                        subjectLabelTurnsAdded = picked.length - beforeLabel;
                    }
                    subjectTurnsAdded = picked.length - before;
                }
                if (picked.length > 0) {
                    const { data: rows, error: rowsError } = await admin
                        .from("chat_turns")
                        .select("id, content, platform, speakers, created_at")
                        .eq("user_id", userId)
                        .in("id", picked.map((t) => t.turn_id));
                    if (rowsError) {
                        Logger.warn("Time search failed (search continues)", { requestId, error: rowsError.message });
                    } else {
                        const byId = new Map(((rows ?? []) as any[]).map((r) => [r.id, r]));
                        const found = picked
                            .filter((t) => byId.has(t.turn_id))
                            .map((t) => ({ ...byId.get(t.turn_id), vector_similarity: t.similarity, fact: t.fact })) as TurnCandidate[];
                        const cleaned = cleanResults(found as any[], query) as TurnCandidate[];
                        timeTurns = cleaned.filter((c) => !isRecallAttempt(c, query));
                        recallAttemptsDropped += cleaned.length - timeTurns.length;
                    }
                }
            }
        }

        // Date every candidate by when it was said, not when it was stored:
        // imported history is stored long after (see _shared/said-at.ts).
        if (judge && anthropicKey) {
            const ids = [...new Set(
                [...usableTurns, ...keywordTurns, ...factTurns, ...factWordTurns, ...replyTurns, ...timeTurns, ...sectionCandidates]
                    .map((item) => turnIdOf(item as any))
                    .filter((id): id is string => typeof id === "string"),
            )];
            if (ids.length > 0) {
                const { data, error } = await admin
                    .from("chat_turns")
                    .select("id, start_timestamp")
                    .eq("user_id", userId)
                    .in("id", ids);
                if (error) {
                    Logger.warn("Said-at lookup failed (stored dates shown)", { requestId, error: error.message });
                } else {
                    const saidAt = saidAtByTurn(data as any[]);
                    usableTurns = withSaidAt(usableTurns as any[], saidAt) as TurnCandidate[];
                    keywordTurns = withSaidAt(keywordTurns as any[], saidAt) as TurnCandidate[];
                    factTurns = withSaidAt(factTurns as any[], saidAt) as TurnCandidate[];
                    factWordTurns = withSaidAt(factWordTurns as any[], saidAt) as TurnCandidate[];
                    replyTurns = withSaidAt(replyTurns as any[], saidAt) as TurnCandidate[];
                    timeTurns = withSaidAt(timeTurns as any[], saidAt) as TurnCandidate[];
                    sectionCandidates = withSaidAt(sectionCandidates as any[], saidAt) as SectionHit[];
                }
            }
        }

        // Shown first, in the order the question's time asks for (earliest,
        // newest, or closest within the period); the other lanes leave them out.
        const timePassages = judge && anthropicKey
            ? factPassages(timeTurns, [], JUDGE_TIME_PASSAGES + JUDGE_SUBJECT_PASSAGES + JUDGE_SUBJECT_LABEL_PASSAGES).map((p) => ({ ...p, lane: TIME_LANE } as unknown as SectionHit))
            : [];
        const timeIds = new Set(timePassages.map((p) => p.id));
        const meaningPassages = judge && anthropicKey ? turnPassages(usableTurns).filter((p) => !timeIds.has(p.id)) : [];
        const wordPassages = judge && anthropicKey ? keywordPassages(keywordTurns, [...timePassages, ...meaningPassages].map((p) => p.id)) : [];
        const statedPassages = judge && anthropicKey
            ? factPassages(factTurns, [...timePassages, ...meaningPassages, ...wordPassages].map((p) => p.id))
            : [];
        const statedWordPassages = judge && anthropicKey
            ? factPassages(factWordTurns, [...timePassages, ...meaningPassages, ...wordPassages, ...statedPassages].map((p) => p.id), JUDGE_FACT_WORD_PASSAGES).map((p) => ({ ...p, lane: FACT_WORD_LANE } as unknown as SectionHit))
            : [];
        const answerPassages = judge && anthropicKey
            ? replyPassages(replyTurns, [...timePassages, ...meaningPassages, ...wordPassages, ...statedPassages, ...statedWordPassages].map((p) => p.id))
            : [];
        const passages = judge && anthropicKey
            ? [...timePassages, ...meaningPassages, ...wordPassages, ...statedPassages, ...statedWordPassages, ...answerPassages, ...sectionCandidates.slice(0, JUDGE_SECTION_PASSAGES)]
            : [];

        let sectionHits = sectionCandidates;
        let rule = SIMILARITY_RULE;
        let scoredBy = "similarity";
        let rerankMs: number | null = null;
        let turns = turnResults;
        if (passages.length > 0) {
            try {
                const anthropic = new AnthropicClient(anthropicKey!, { userId, edgeFunction: "search_memories" });
                const judgeStarted = Date.now();
                const judgePrompt = buildJudgePrompt(query, passages);
                const judgeMs: (number | null)[] = JUDGE_MODELS.map(() => null);
                const askJudge = async (model: string, call: number, timeoutMs: number) => {
                    judgeMs[call] = null;
                    const reply = await anthropic.generateJsonCompletion(
                        JUDGE_SYSTEM_PROMPT,
                        judgePrompt,
                        { maxTokens: JUDGE_MAX_TOKENS, maxRetries: 0, timeoutMs, operation: "section_judge", model },
                        requestId,
                    );
                    judgeMs[call] = Date.now() - judgeStarted;
                    return parseJudgeReply(reply, passages.length);
                };
                // Every listed model at once (answers are merged, see
                // mergeJudgements); if none answers, the fallback model once.
                const asked = await askJudges(askJudge);
                const answers = asked.answers;
                if (answers.every((a) => !a)) throw new Error(asked.errors.find((e) => e) ?? "the judge gave no readable answer");
                rerankMs = Date.now() - judgeStarted;
                // First/latest questions: the judge picks, the dates order.
                const judgement = orderByTime(mergeJudgements(...answers), passages, intent?.order);
                const kept = applyJudgement(passages, judgement);
                sectionHits = kept.filter((p) => (p.kind as string) !== TURN_KIND);
                // Structured decisions (technical questions) are exact facts added
                // by the turn search, not judged passages: keep them.
                if (judgeTurns) turns = [...turnResults.filter((r) => r?.platform === "decision_entity"), ...judgedTurnResults(kept, [...timeTurns, ...usableTurns, ...keywordTurns, ...factTurns, ...factWordTurns, ...replyTurns])];
                rule = JUDGE_RULE;
                scoredBy = "judge";
                Logger.info("Judge", {
                    requestId,
                    ms: rerankMs,
                    shown: passages.map((p, i) => `${i + 1}:${(p as any).lane === KEYWORD_LANE ? "word" : (p as any).lane === FACT_LANE ? "fact" : (p as any).lane === FACT_WORD_LANE ? "factword" : (p as any).lane === REPLY_LANE ? "reply" : (p as any).lane === TIME_LANE ? "time" : p.kind}:${Number(p.similarity).toFixed(2)}:${String(p.heading ?? "").slice(0, 40)}`),
                    shownIds: passages.map((p) => String(p.turn_id ?? p.id).slice(0, 8)),
                    keywordTerms: terms,
                    relevant: judgement.relevant.map((i) => i + 1),
                    answers: answers.map((j) => j ? j.relevant.map((i) => i + 1) : null),
                    judgeModels: asked.fallback ? [...JUDGE_MODELS, asked.fallback] : JUDGE_MODELS,
                    judgeFallback: asked.fallback,
                    judgeMs,
                    judgeErrors: asked.errors,
                    whole: judgement.whole.map((i) => i + 1),
                });
            } catch (e) {
                Logger.warn("Judge failed (using scores)", { requestId, error: (e as Error).message });
            }
        } else if (judgeTurns && judge && anthropicKey) {
            // Nothing close enough to show the judge: nothing to return.
            turns = turnResults.filter((r) => r?.platform === "decision_entity");
        }

        const selected = selectSections(sectionHits, undefined, rule);
        // A turn with two matching sections, or one the judge wants whole, is
        // being asked about as a whole: fetch its outline as well.
        let outlines: SectionHit[] = [];
        const wantOutline = turnsWantingOutline(selected, rule);
        if (wantOutline.length > 0) {
            const { data: outlineRows } = await admin
                .from("turn_sections")
                .select("id, turn_id, kind, section_index, heading, content")
                .eq("user_id", userId)
                .eq("kind", "outline")
                .in("turn_id", wantOutline);
            outlines = (outlineRows ?? []).map((row: any) => {
                const source = selected.find((s) => s.turn_id === row.turn_id)!;
                return { ...row, similarity: 0, platform: source.platform, speakers: source.speakers, created_at: source.created_at };
            });
        }
        Logger.info("Sections matched", {
            requestId,
            scoredBy,
            rerankMs,
            shown: passages.length,
            recallAttemptsDropped,
            keywordFound: keywordTurns.length,
            keywordShown: wordPassages.length,
            factFound: factTurns.length,
            factShown: statedPassages.length,
            factWordFound: factWordTurns.length,
            factWordShown: statedWordPassages.length,
            timeIntent: intent ? `${intent.order ?? "period"}${intent.from !== null ? ":" + new Date(intent.from).toISOString().slice(0, 10) : ""}` : null,
            timeShown: timePassages.length,
            timeSubjects,
            subjectTurnsAdded,
            subjectLabelTurnsAdded,
            turnsReturned: turns.length,
            returned: selected.length,
            outlines: outlines.length,
            topSimilarity: sectionCandidates.slice(0, 5).map((h) => Number(h.similarity).toFixed(3)),
        });
        return selected.length > 0 ? mergeSectionResults(turns, selected, outlines) : turns;
    } catch (e) {
        Logger.warn("Judging threw (search continues)", { requestId, error: (e as Error).message });
        return turnResults;
    }
}

/**
 * Memory cards for the names in the query (see _shared/memory-cards.ts).
 * Never fails the search: a missing table or a database error means no cards.
 */
async function findMemoryCards(admin: any, userId: string, query: string, requestId: string): Promise<Record<string, unknown>[]> {
    try {
        const keys = queryAliasKeys(query);
        if (keys.length === 0) return [];
        const { data, error } = await admin
            .from("memory_cards")
            .select("id, card_key, name, aliases, description, key_facts, user_note, mention_count, latest_evidence_at, built_at, pinned")
            .eq("user_id", userId)
            .eq("status", "ready")
            .overlaps("aliases", keys)
            .limit(20);
        if (error) {
            Logger.warn("Memory card lookup failed (search continues)", { requestId, error: error.message });
            return [];
        }
        return pickCards((data ?? []) as CardRow[], keys, MAX_CARDS_PER_SEARCH, queryAsksAbout(query)).map(cardToResult);
    } catch (e) {
        Logger.warn("Memory card lookup threw (search continues)", { requestId, error: (e as Error).message });
        return [];
    }
}

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    ...securityHeaders(),
};

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    const requestId = crypto.randomUUID();
    Logger.info("Received search request", { requestId });

    try {
        const body = await req.json();
        const {
            query,
            userId: bodyUserId,
            profileId: bodyProfileId,
            useHyde = true,     // Default: HyDE enabled
            hydeWeight = 0.6,   // Default: 60% HyDE, 40% raw
            topK = 20,
            fast = false,       // Fast path: skip HyDE, reranking, entity search
            confidenceThreshold,  // Override default 0.40 confidence filter
            mmrLambda,            // MMR diversity/relevance (0.35 synthesis, 0.5 default)
            recentTopics,         // Recent topic words for implicit query enrichment
            conversationWindow,   // Recent messages from current conversation for coreference resolution
            projectId,            // Project scoping for K.Y.T. Vault
            excludePlatforms,     // Platforms to exclude from results (e.g. ["claude-code"])
            speakerFilter,        // Only return turns with this speaker (e.g. "user")
            queryType,            // 'technical' for code queries — adjusts BM25/HyDE weights
            isRecallQuery,        // True when user is recalling past conversation — tightens echo filtering
        } = body;

        // Resolve caller identity. The edge function uses the service-role key
        // internally (bypasses RLS), so we MUST establish who the caller is:
        //   - Real user JWT  → that user (production clients).
        //   - Service role   → trusted backend (benchmark harness / admin) may
        //                       impersonate any user via the body userId.
        //   - Anon key/other → no impersonation (prevents anon-key IDOR where
        //                       anyone could query any user's memories).
        // Requires verify_jwt = true so the decoded role claim is trustworthy.
        const supabaseAdmin = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );
        const { userId, isServiceRole } = await resolveUserId(
            req.headers.get("Authorization"),
            supabaseAdmin,
            bodyUserId,
        );
        if (isServiceRole) {
            Logger.info("Service-role caller — body userId honored", { requestId, userId });
        }

        if (!query || !userId) {
            Logger.warn("Missing query or userId", { requestId, query, userId });
            return new Response(JSON.stringify({ error: !userId ? "Authentication required" : "Missing query" }), {
                status: !userId ? 401 : 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // Rate limit per userId (tier-aware). Service-role callers (benchmark
        // harness / admin tooling) bypass limits so bulk eval runs stay
        // deterministic and aren't throttled by the in-memory limiter.
        if (!isServiceRole) {
            const tier = await getUserTier(userId);
            const limits = getTierLimits(tier);
            if (!checkRateLimit('search_memories', userId, limits.searchesPerMin)) {
                Logger.warn("Rate limited", { requestId, userId, tier });
                return rateLimitResponse(corsHeaders);
            }
        }

        // Temporal + platform recency fallback: simple ORDER BY created_at DESC
        if (body.recentByPlatform) {
            Logger.info("Temporal+platform recency fallback", {
                requestId, platform: body.recentByPlatform, userId
            });
            const profileId = bodyProfileId || userId;
            const results = await getRecentByPlatform(
                body.recentByPlatform, userId, topK, profileId
            );
            return new Response(JSON.stringify({
                success: true,
                results,
                meta: { requestId, recentByPlatform: body.recentByPlatform },
            }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        Logger.info("Executing search", {
            requestId,
            query,
            userId,
            useHyde,
            hydeWeight
        });

        // Build search options
        const options: SearchOptions = {
            topK,
            useHyde: fast ? false : useHyde,
            hydeWeight,
            fast,
            confidenceThreshold,
            mmrLambda,
            recentTopics: recentTopics || undefined,
            conversationWindow: conversationWindow || undefined,
            edgeFunction: 'search_memories',
            excludePlatforms: excludePlatforms || undefined,
            speakerFilter: speakerFilter || undefined,
            queryType: queryType || undefined,
            isRecallQuery: isRecallQuery || undefined,
        };

        // Get relevant memories using the full Hybrid HyDE pipeline:
        // 1. Entity search + HyDE generation (parallel)
        // 2. Adaptive short-circuit for entity matches
        // 3. Dual embedding (HyDE + raw)
        // 4. Dual vector search (parallel)
        // 5. RRF merge
        // 6. Rerank → BM25 → Entity boost → Confidence filter → Top-5
        // MVP: profileId = userId (1:1). Future: pass to RPC calls for multi-profile isolation.
        const profileId = bodyProfileId || userId;
        const pipelineDiag: Record<string, any> = {};
        options._diagnostics = pipelineDiag;
        const judgeResults = body?.judgeSections !== false;
        const capture: { queryEmbedding?: number[]; wantJudgeCandidates?: boolean; judgeCandidates?: any[]; shortPrompts?: ShortPrompt[] } = { wantJudgeCandidates: judgeResults && fast === true };
        options._capture = capture;
        const [turnResults, cards] = await Promise.all([
            getRelevantMemories(query, userId, options, requestId, profileId, projectId || undefined),
            findMemoryCards(supabaseAdmin, userId, query, requestId),
        ]);
        // Cards first: a question that names a thing gets the short record of
        // what that thing is ahead of the supporting turns.
        const withParts = await withJudge(supabaseAdmin, userId, capture.queryEmbedding, query, turnResults, capture.judgeCandidates, projectId || undefined, requestId, judgeResults, capture.shortPrompts ?? []);
        const results = [...cards, ...cleanResults(withParts, query)];

        Logger.info("Search completed", {
            requestId,
            resultCount: results.length,
            memoryCards: cards.length,
            hydeUsed: useHyde
        });

        return new Response(JSON.stringify({
            success: true,
            results,
            meta: {
                requestId,
                hydeEnabled: fast ? false : useHyde,
                hydeWeight,
                fast,
                ...(Object.keys(pipelineDiag).length > 0 ? { pipeline: pipelineDiag } : {}),
            }
        }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (error) {
        Logger.error("Search failed", { requestId, error: error.message });
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});

# supabase/functions/_shared/get_relevant_memories.ts

**Lines:** 1790 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** anthropic, auth-tokens, deduplication, embeddings, hyde, mmr, openai, rls, rrf, supabase, typescript

## Purpose
Memory Retrieval Pipeline with Hybrid HyDE Full pipeline: 1. Adaptive Short-Circuit Check (skip HyDE for high-confidence entity matches) 2. Parallel Generation: HyDE document + Entity search 3. Parallel Embedding: HyDE doc + Raw query 4. Parallel Vector Search: Search with both embeddings 5. RRF Mer

## Dependencies
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `./huggingface-client.ts` (local): HuggingFaceClient, HFRerankResponse
- `./anthropic-client.ts` (local): AnthropicClient, type ClientContext
- `./utils.ts` (local): Logger
- `./hyde-generator.ts` (local): generateHyDEWithFallback, shouldSkipHyDE
- `./rrf.ts` (local): mergeHydeAndRawResults, fallbackToRawResults, reciprocalRankFusion
- `./quality-penalties.ts` (local): applyQualityPenalties
- `./mmr.ts` (local): deduplicateByContent, applyServerMMR, applyKeywordBoost as applyPostMMRKeywordBoost

## Exports (Public API)
- **getRelevantMemories** (function) — line 818
- **getRecentByPlatform** (function) — line 1751

## Functions

### HAS_ENTITIES({ test: (s: string) [lines 71-71]
**Size:** 1 lines
**Assessment:** ✅ Clean.

### extractPlatformMention(message: string) [lines 162-166]
Extract platform mention from a user query (e.g. "on Gemini" → "gemini").
**Size:** 5 lines
**Assessment:** ✅ Clean.

### detectRecallIntent(query: string) [lines 201-229]
Detect if a query is a recall attempt (user trying to remember past conversation).
**Size:** 29 lines
**Assessment:** ✅ Clean.

### filterQueryEchoes(query: string, candidates: Candidate[], isRecallQuery = false) [lines 244-311]
Filter self-referential results using 3-layer defense:
**Size:** 68 lines
**Assessment:** 🟡 Moderate length (68 lines).

### overlap([...queryWords].filter(w) [lines 285-289]
── Layer A: Lexical overlap (threshold-adjusted for recall queries) ─
**Size:** 5 lines
**Assessment:** ✅ Clean.

### newWords([...contentWords].filter(w) [lines 297-301]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### escapeRegex(s: string) [lines 314-316]
Escape regex special characters in a string */
**Size:** 3 lines
**Assessment:** ✅ Clean.

### applyBm25Boost(query: string, items: CandidateWithScore[], maxBoost = 0.3) [lines 319-349]
Simple BM25-style keyword boost. maxBoost defaults to 0.3 (30%), raised to 0.5 for technical queries. */
**Size:** 31 lines
**Assessment:** ✅ Clean.

### bm25Scores(items.map((item) [lines 323-333]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### applyGravityBoost(items: CandidateWithScore[]) [lines 357-370]
Gravity boost: gives high-salience memories a tiebreaker advantage.
**Size:** 14 lines
**Assessment:** ✅ Clean.

### expandQueryWithSynonyms(query: string, dynamicSynonyms?: Record<string, string[]>) [lines 500-514]
**Size:** 15 lines
**Assessment:** ✅ Clean.

### uniqueTerms([...new Set(matches.map(t) [lines 536-541]
Deduplicate and expand via static synonyms
**Size:** 6 lines
**Assessment:** ✅ Clean.

### ids(merged.map((e: any) [lines 644-647]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### detectPreferenceQuery(query: string) [lines 673-706]
vector pipeline. 0ms cost — runs before any embedding generation.
**Size:** 34 lines
**Assessment:** ✅ Clean.

### conceptEntities(textEntities.filter((e: any) [lines 791-798]
Filter to CONCEPT/ANALOGY/THEME types only
**Size:** 8 lines
**Assessment:** ✅ Clean.

### topicEntities(entities.filter((e: any) [lines 1214-1220]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### entityConfidences(topicEntities.map((e: any) [lines 1217-1220]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### dotProduct(rawEmbedding.reduce((sum, v, i) [lines 1299-1309]
HyDE confidence gate: if HyDE embedding drifted too far from raw query,
**Size:** 11 lines
**Assessment:** ✅ Clean.

### magRaw(Math.sqrt(rawEmbedding.reduce((sum, v) [lines 1300-1309]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### magHyde(Math.sqrt(hydeEmbedding.reduce((sum, v) [lines 1301-1309]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### existingTurnIds(candidates.map(c) [lines 1424-1425]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### seenIds(new Set(candidates.map(c) [lines 1442-1462]
Add newest entity mentions as candidates with entity_boost flag
**Size:** 21 lines
**Assessment:** 🟡 Deep nesting (indent 32). Consider early returns or extraction.

### turnIds(results.map(r) [lines 1598-1655]
**Size:** 58 lines
**Assessment:** 🟡 Moderate length (58 lines).
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### already(entities.some(e) [lines 1636-1642]
**Size:** 7 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### docs(candidates.map((c) [lines 1675-1690]
Use contextual_content for reranking when available — richer text
**Size:** 16 lines
**Assessment:** ✅ Clean.

### filtered(gravityBoosted.filter((c) [lines 1732-1741]
Confidence filter — uses param (default 0.40, overridable via intent classification)
**Size:** 10 lines
**Assessment:** ✅ Clean.

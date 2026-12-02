# src/context-retrieval.js

**Lines:** 902 | **Language:** JavaScript | **Subsystem:** retrieval
**Tags:** anthropic, auth-tokens, chrome-storage, circuit-breaker, deduplication, embeddings, fetch-api, hyde, javascript, mmr, openai, rate-limiting, rls, rrf, supabase

## Purpose
Context Retrieval Module Extracted from background.js — the full getContextForInjection() pipeline. Owns: preference router, search dispatch, confidence filter, injection building. Quality penalties, MMR, keyword boost, echo/meta/deflection filters are now handled server-side (quality-penalties.ts +

## Dependencies
- `./browser-search.js` (local): searchHybrid
- `./query-transformer.js` (local): transformQuery, fetchRecentTopicsFromSupabase
- `../kyt-memory-injection-builder.js` (local): buildMemoryInjection, buildNaturalLanguageInjection, buildErrorInjection
- `./confidence-filter.js` (local): filterByConfidence
- `./edge-search.js` (local): searchViaEdgeFunction
- `./intent-classifier.js` (local): scoreTemporalReference, scoreSynthesisIntent
- `./hyde-search-generator.js` (local): hydeCB
- `./embedding-circuit-breaker.js` (local): isEmbeddingCircuitOpen
- `./supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY
- `./auth-config.js` (local): getApiConfig, getRoutingMode
- `./auth/auth-service.js` (local): AUTH_SESSION_KEY
- `./profile-manager.js` (local): getActiveProfileId
- `./project-manager.js` (local): getActiveProject
- `./recent-topic-cache.js` (local): getRecentTopics

## Exports (Public API)
- **extractPlatformMention** (function) — line 33
- **withTimeout** (function) — line 43
- **stripInjectionPrefix** (function) — line 57
- **INTERROGATIVE_RE** (const) — line 107
- **detectIsQuestion** (function) — line 109
- **detectPreferenceQuery** (function) — line 138
- **lookupPreferencesViaREST** (function) — line 188
- **synthesizePreferenceItems** (function) — line 246
- **getContextForInjection** (function) — line 283

## Functions

### extractPlatformMention(message) [lines 33-38]
Extract which platform is mentioned in a query (null if none or cross-platform).
**Size:** 6 lines
**Assessment:** ✅ Clean.

### withTimeout(promise, ms, label) [lines 43-51]
===== DEFENSIVE TIMEOUT HELPER =====
**Size:** 9 lines
**Assessment:** ✅ Clean.

### stripInjectionPrefix(content) [lines 57-100]
===== INJECTION PREFIX STRIPPING =====
**Size:** 44 lines
**Assessment:** ✅ Clean.

### detectIsQuestion(content, role) [lines 109-117]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### detectPreferenceQuery(query) [lines 138-177]
Ported from supabase/functions/_shared/get_relevant_memories.ts
**Size:** 40 lines
**Assessment:** ✅ Clean.

### lookupPreferencesViaREST(category, apiConfig) [lines 188-237]
Look up user preferences via Supabase REST RPC.
**Size:** 50 lines
**Assessment:** ✅ Clean.

### synthesizePreferenceItems(prefRows) [lines 246-267]
Convert preference RPC rows to the injection item format expected by
**Size:** 22 lines
**Assessment:** ✅ Clean.

### getContextForInjection(userMessage, config, deps = {}) [lines 283-314]
Main context retrieval pipeline.
**Size:** 32 lines
**Assessment:** ✅ Clean.

### _runContextPipeline(userMessage, config, deps, startTime) [lines 317-901]
@private Inner pipeline — extracted so getContextForInjection can race it against a timeout. */
**Size:** 585 lines
**Assessment:** 🔴 Very long (585 lines). Should be broken into smaller functions.
**Assessment:** 🟡 13 try/catch blocks. Consider consolidating error handling.

### existingIds(new Set(contextItems.map(i) [lines 685-688]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### newItems(recencyItems.filter(i) [lines 686-688]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### existingIds(new Set(contextItems.map(i) [lines 712-715]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### newItems(synthItems.filter(i) [lines 713-715]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### prefIds(new Set(prefItems.map(p) [lines 803-808]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### highestVectorScore(filteredItems.reduce((max, item) [lines 805-808]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### prefAsVector(prefItems.map(p) [lines 810-827]
**Size:** 18 lines
**Assessment:** ✅ Clean.

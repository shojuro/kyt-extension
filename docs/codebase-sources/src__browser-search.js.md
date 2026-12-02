# src/browser-search.js

**Lines:** 1588 | **Language:** JavaScript | **Subsystem:** search
**Tags:** auth-tokens, chrome-storage, circuit-breaker, deduplication, embeddings, fetch-api, hyde, javascript, openai, rls, rrf, supabase

## Purpose
KYT Day 2: Browser-Compatible Search Module Performs vector similarity search on stored messages Uses fetch() and chrome.storage APIs (works in extension context) Phase 7: Query Transformation Integration - Transforms vague queries into optimized search terms - Improves search precision via LLM-powe

## Dependencies
- `./query-transformer.js` (local): transformQuery, extractRecentTopics
- `./bm25-search.js` (local): searchBM25, getAdaptiveWeights, countQueryWords
- `./query-expansion.js` (local): QueryExpander
- `./utils/fetch.js` (local): fetchWithTimeout
- `./hyde-search-generator.js` (local): generateHyDEDocument, hydeCB
- `./profile-manager.js` (local): getActiveProfileId
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **prewarmEmbeddingModel** (function) — line 115
- **searchMessages** (function) — line 148
- **findSimilarMessages** (function) — line 325
- **searchHybrid** (function) — line 1070

## Functions

### getConfig() [lines 51-72]
Get API configuration from chrome.storage
**Size:** 22 lines
**Assessment:** ✅ Clean.

### generateQueryEmbedding(query, _apiKey) [lines 82-107]
Generate embedding for search query via server-side edge function.
**Size:** 26 lines
**Assessment:** ✅ Clean.

### prewarmEmbeddingModel() [lines 115-136]
Pre-warm the HuggingFace embedding model by sending a lightweight request.
**Size:** 22 lines
**Assessment:** ✅ Clean.

### searchMessages(query, options = {}) [lines 148-317]
Search messages by semantic similarity
**Size:** 170 lines
**Assessment:** 🟡 Long (170 lines). Consider extracting sub-routines.

### fetchTimer(setTimeout(() [lines 241-262]
**Size:** 22 lines
**Assessment:** ✅ Clean.

### retryTimer(setTimeout(() [lines 274-293]
**Size:** 20 lines
**Assessment:** ✅ Clean.

### findSimilarMessages(messageId, limit = 5) [lines 325-392]
Find messages similar to a given message
**Size:** 68 lines
**Assessment:** 🟡 Moderate length (68 lines).

### searchSupabaseText(query, options = {}) [lines 407-543]
Supabase text search fallback
**Size:** 137 lines
**Assessment:** 🟡 Long (137 lines). Consider extracting sub-routines.

### fetchKeyword(keyword, params) [lines 467-476]
Helper: fetch one keyword's results
**Size:** 10 lines
**Assessment:** ✅ Clean.

### keywordResults(await Promise.all(keywords.map(async (keyword) [lines 479-508]
Launch all keyword fetches in parallel
**Size:** 30 lines
**Assessment:** ✅ Clean.

### searchSupabaseChatTurnsText(query, options = {}) [lines 557-690]
Supabase text search on chat_turns table (keyword fallback for cross-platform recall).
**Size:** 134 lines
**Assessment:** 🟡 Long (134 lines). Consider extracting sub-routines.

### fetchKeyword(keyword, params) [lines 610-619]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### keywordResults(await Promise.all(keywords.map(async (keyword) [lines 622-648]
Launch all keyword fetches in parallel
**Size:** 27 lines
**Assessment:** ✅ Clean.

### searchGraphWalk(query, options = {}) [lines 767-1003]
**Size:** 237 lines
**Assessment:** 🔴 Very long (237 lines). Should be broken into smaller functions.

### entityIds(entities.map(e) [lines 917-918]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### mergeResultsRRF(rankedLists, k = 60) [lines 1015-1047]
Phase 3: Reciprocal Rank Fusion (RRF) for merging ranked lists
**Size:** 33 lines
**Assessment:** ✅ Clean.

### searchHybrid(query, options = {}) [lines 1070-1412]
- Long queries (≥5 words): BM25 weight 0.4, Semantic weight 0.6
**Size:** 343 lines
**Assessment:** 🔴 Very long (343 lines). Should be broken into smaller functions.

### withBudget(promise, ms, label) [lines 1226-1233]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### rerankResults(query, results) [lines 1428-1587]
Rerank results using Jina Reranker API
**Size:** 160 lines
**Assessment:** 🟡 Long (160 lines). Consider extracting sub-routines.

### fallback() [lines 1435-1443]
Fallback helper — attaches a normalized cross_encoder_score so callers
**Size:** 9 lines
**Assessment:** ✅ Clean.

### scores(results.map(r) [lines 1436-1442]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### reranked(results.map((result, idx) [lines 1522-1530]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### jinaScored(reranked.filter(r) [lines 1537-1556]
Scale non-Jina items BELOW the Jina score range.
**Size:** 20 lines
**Assessment:** ✅ Clean.

### unscored(reranked.filter(r) [lines 1538-1556]
**Size:** 19 lines
**Assessment:** ✅ Clean.

### jinaMin(Math.min(...jinaScored.map(r) [lines 1540-1549]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### wScores(unscored.map(r) [lines 1541-1549]
**Size:** 9 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **NOTE** (line 215): exclude_recent_seconds is usually handled by caller (background.js) but we can support it here
- **NOTE** (line 604): exclude_from_search lives on the conversations table, not chat_turns

# src/query-transformer.js

**Lines:** 349 | **Language:** JavaScript | **Subsystem:** core
**Tags:** auth-tokens, embeddings, fetch-api, javascript, openai, rls, supabase

## Purpose
KYT Query Transformation Module Transforms vague user queries into optimized search terms using LLM. Improves semantic search precision by extracting key concepts and technical terms. Phase 7: Query Transformation (Must-have for search quality) /

## Exports (Public API)
- **transformQuery** (function) — line 32
- **extractRecentTopics** (function) — line 278
- **fetchRecentTopicsFromSupabase** (function) — line 311

## Functions

### transformQuery(userQuery, context = {}, apiKey) [lines 32-133]
@param {Object} context - Optional context for transformation
**Size:** 102 lines
**Assessment:** 🟡 Long (102 lines). Consider extracting sub-routines.

### detectQueryPollution(originalQuery, transformedQuery, recentTopics) [lines 143-179]
Detect if transformed query has been polluted with irrelevant context
**Size:** 37 lines
**Assessment:** ✅ Clean.

### newWords(transformedWords.filter(w) [lines 157-162]
Count words in transformed that are completely new (not in original)
**Size:** 6 lines
**Assessment:** ✅ Clean.

### recentTopicsSet(new Set(recentTopics.map(t) [lines 165-175]
Also check for technical term pollution (original check, no length gate)
**Size:** 11 lines
**Assessment:** ✅ Clean.

### isAlreadyOptimized(query) [lines 188-233]
Check if query is already optimized (contains technical or specific emotional terms)
**Size:** 46 lines
**Assessment:** ✅ Clean.

### buildTransformationPrompt(userQuery, context) [lines 242-268]
Build transformation prompt with context
**Size:** 27 lines
**Assessment:** ✅ Clean.

### extractRecentTopics(recentMessages = [], limit = 10) [lines 278-301]
Extract recent topics from conversation history
**Size:** 24 lines
**Assessment:** ✅ Clean.

### fetchRecentTopicsFromSupabase(apiConfig, limit = 10) [lines 311-348]
Fetch recent messages from Supabase and extract topics
**Size:** 38 lines
**Assessment:** ✅ Clean.

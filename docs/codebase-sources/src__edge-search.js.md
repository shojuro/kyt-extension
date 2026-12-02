# src/edge-search.js

**Lines:** 123 | **Language:** JavaScript | **Subsystem:** search
**Tags:** chrome-storage, embeddings, hyde, javascript, mmr, openai, rrf, supabase

## Purpose
Search memories via search_memories edge function. For authenticated users, this replaces the client-side HuggingFace embedding, Supabase RPC match_messages_v2, BM25, and Jina reranking calls in browser-search.js.  The edge function runs the full pipeline server-side: HyDE -> dual embedding -> dual 

## Dependencies
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **searchViaEdgeFunction** (function) — line 24

## Functions

### searchViaEdgeFunction(query, options = {}) [lines 24-122]
Search memories via the search_memories edge function.
**Size:** 99 lines
**Assessment:** 🟡 Moderate length (99 lines).

### mapped(rawResults.map((item) [lines 86-113]
**Size:** 28 lines
**Assessment:** ✅ Clean.

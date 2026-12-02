# src/hyde-search-generator.js

**Lines:** 106 | **Language:** JavaScript | **Subsystem:** search
**Tags:** anthropic, circuit-breaker, embeddings, hyde, javascript, openai, supabase

## Purpose
Client-side HyDE (Hypothetical Document Embeddings) generator for search. When a user queries "the walking analogy", this generates a hypothetical conversation about a child learning to walk, bridges the vocabulary gap, and enables semantic search to find the actual stored content. Mirrors the serve

## Dependencies
- `./embedding-circuit-breaker.js` (local): createCircuitBreaker
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **hydeCB** (const) — line 21
- **generateHyDEDocument** (function) — line 46

## Functions

### generateHyDEDocument(query) [lines 46-105]
Generate a hypothetical document (conversation snippet) for a search query.
**Size:** 60 lines
**Assessment:** 🟡 Moderate length (60 lines).

### hasAnyTerm(queryTerms.some(t) [lines 87-91]
**Size:** 5 lines
**Assessment:** ✅ Clean.

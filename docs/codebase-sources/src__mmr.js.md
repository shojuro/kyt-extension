# src/mmr.js

**Lines:** 397 | **Language:** JavaScript | **Subsystem:** core
**Tags:** deduplication, embeddings, javascript, mmr, supabase

## Purpose
MMR (Maximal Marginal Relevance) Implementation Purpose: Rerank search results to balance relevance and diversity Critical for: Preventing similar results from dominating (e.g., "Jennifer" vs "Jenn") Algorithm: 1. Start with highest-relevance item 2. For each subsequent item, score = λ * relevance -

## Exports (Public API)
- **extractEntities** (function) — line 158
- **applyMMR** (function) — line 239
- **MMR_PRESETS** (const) — line 381

## Functions

### distanceToSimilarity(distance) [lines 31-33]
- Lower λ = more weight on diversity
**Size:** 3 lines
**Assessment:** ✅ Clean.

### similarityToRelevance(similarity) [lines 42-45]
Calculate similarity to relevance score (0 to 1)
**Size:** 4 lines
**Assessment:** ✅ Clean.

### cosineSimilarity(embedding1, embedding2) [lines 55-80]
Calculate cosine similarity between two embeddings
**Size:** 26 lines
**Assessment:** ✅ Clean.

### extractEntities(item) [lines 158-189]
**Size:** 32 lines
**Assessment:** ✅ Clean.

### isSameEntity(item1, item2) [lines 198-210]
Check if two items refer to the same entity
**Size:** 13 lines
**Assessment:** ✅ Clean.

### applyMMR(candidates, maxResults, lambda = 0.5, options = {}) [lines 239-373]
- embedding: number[] (optional, for inter-item similarity calculation)
**Size:** 135 lines
**Assessment:** 🟡 Long (135 lines). Consider extracting sub-routines.

### hasEmbeddings(candidates.every(c) [lines 265-284]
Check if embeddings are available for inter-item similarity
**Size:** 20 lines
**Assessment:** ✅ Clean.

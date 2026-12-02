# supabase/functions/_shared/mmr.ts

**Lines:** 201 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** deduplication, embeddings, mmr, typescript

## Purpose
MMR (Maximal Marginal Relevance) — Server-side implementation Ported from src/mmr.js. Balances relevance and diversity in search results. Uses embeddings when available, falls back to score-only ranking. Algorithm: 1. Start with highest-scored item 2. For each subsequent item: score = λ * relevance 

## Dependencies
- `./utils.ts` (local): Logger

## Exports (Public API)
- **deduplicateByContent** (function) — line 64
- **applyServerMMR** (function) — line 96
- **applyKeywordBoost** (function) — line 178

## Functions

### cosineSimilarity(a: number[], b: number[]) [lines 26-38]
============================================================================
**Size:** 13 lines
**Assessment:** ✅ Clean.

### contentSimilarity(a: string, b: string) [lines 44-54]
Content-based similarity fallback when embeddings unavailable.
**Size:** 11 lines
**Assessment:** ✅ Clean.

### maxScore(Math.max(...candidates.map(c) [lines 111-162]
Normalize rerank_scores to [0, 1] for MMR relevance component
**Size:** 52 lines
**Assessment:** 🟡 Moderate length (52 lines).

### minScore(Math.min(...candidates.map(c) [lines 112-162]
**Size:** 51 lines
**Assessment:** 🟡 Moderate length (51 lines).

### scores(items.map(item) [lines 185-192]
**Size:** 8 lines
**Assessment:** ✅ Clean.

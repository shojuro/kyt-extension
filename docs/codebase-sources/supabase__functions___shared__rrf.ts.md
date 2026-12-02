# supabase/functions/_shared/rrf.ts

**Lines:** 153 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** embeddings, hyde, rrf, typescript

## Purpose
Reciprocal Rank Fusion (RRF) Merges results from multiple ranking lists into a single fused ranking. RRF is robust to outliers and works well for combining different retrieval methods. Formula: RRF(d) = Σ (weight_i / (k + rank_i(d))) where k is a smoothing constant (default: 60) Reference: https://p

## Dependencies
- `./utils.ts` (local): Logger

## Exports (Public API)
- **reciprocalRankFusion** (function) — line 45
- **mergeHydeAndRawResults** (function) — line 103
- **fallbackToRawResults** (function) — line 142

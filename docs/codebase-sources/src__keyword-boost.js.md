# src/keyword-boost.js

**Lines:** 254 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript, mmr

## Purpose
BM25 Keyword Boost Module Applies keyword coverage boost to search results after MMR diversity ranking. Addresses cases where MMR's diversity objective (λ=0.3) may de-rank keyword-rich candidates in favor of variety, particularly important for entity queries. Version: 1.2.1 Integration Point: backgr

## Exports (Public API)
- **applyKeywordBoost** (function) — line 161
- **updateConfig** (function) — line 227
- **getConfig** (function) — line 240
- **__testing__** (const) — line 248

## Functions

### extractQueryTerms(query) [lines 46-69]
============================================================================
**Size:** 24 lines
**Assessment:** ✅ Clean.

### calculateCoverage(queryTerms, content) [lines 78-100]
Calculate keyword coverage for a candidate
**Size:** 23 lines
**Assessment:** ✅ Clean.

### matchedTermsList(queryTerms.filter(term) [lines 90-99]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### boostCandidate(candidate, queryTerms, boostFactor) [lines 114-137]
============================================================================
**Size:** 24 lines
**Assessment:** ✅ Clean.

### applyKeywordBoost(query, candidates, options = {}) [lines 161-216]
@param {boolean} [options.debugMode] - Enable verbose logging (default: false)
**Size:** 56 lines
**Assessment:** 🟡 Moderate length (56 lines).

### boostedCandidates(candidates.map(candidate) [lines 204-213]
Apply boost to each candidate
**Size:** 10 lines
**Assessment:** ✅ Clean.

### updateConfig(updates) [lines 227-233]
============================================================================
**Size:** 7 lines
**Assessment:** ✅ Clean.

### getConfig() [lines 240-242]
Get current configuration
**Size:** 3 lines
**Assessment:** ✅ Clean.

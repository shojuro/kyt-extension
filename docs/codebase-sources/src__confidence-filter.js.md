# src/confidence-filter.js

**Lines:** 193 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript, mmr

## Purpose
Confidence Threshold Filter Priority 2 feature: Filter search results by cross-encoder confidence scores. Implements "no results > wrong results" philosophy. Version: 2.0.0 Updated: Uses Jina cross-encoder scores (0.0-1.0 calibrated) Previous: BGE reranker via HuggingFace (broken - 400 error, not su

## Exports (Public API)
- **filterByConfidence** (function) — line 69
- **getConfig** (function) — line 169
- **updateConfig** (function) — line 179
- **__testing__** (const) — line 187

## Functions

### filterByConfidence(results, threshold = FILTER_CONFIG.defaultThreshold) [lines 69-124]
{ message_id: 'c', cross_encoder_score: 0.35, content: '...' }
**Size:** 56 lines
**Assessment:** 🟡 Moderate length (56 lines).

### passed(results.filter(r) [lines 85-88]
Filter by confidence threshold
**Size:** 4 lines
**Assessment:** ✅ Clean.

### scores(results.map(r) [lines 102-111]
Calculate highest score for debugging
**Size:** 10 lines
**Assessment:** ✅ Clean.

### scores(passed.map(r) [lines 115-123]
Success - return filtered results
**Size:** 9 lines
**Assessment:** ✅ Clean.

### generateSuggestions(results, threshold) [lines 140-157]
============================================================================
**Size:** 18 lines
**Assessment:** ✅ Clean.

### scores(results.map(r) [lines 149-154]
Add threshold context if very close to passing
**Size:** 6 lines
**Assessment:** ✅ Clean.

### getConfig() [lines 169-171]
============================================================================
**Size:** 3 lines
**Assessment:** ✅ Clean.

### updateConfig(updates) [lines 179-181]
Update filter configuration.
**Size:** 3 lines
**Assessment:** ✅ Clean.

## Notes & TODOs
- **TODO** (line 144): Future enhancement - extract entities/keywords from results for specific suggestions

# src/assistant-quality-detector.js

**Lines:** 275 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript, rrf

## Purpose
Assistant Quality Detector Detects low-value assistant messages: deflections ("I don't have access to"), echo/clarification paraphrases ("So you want to know about X?"), and non-answers that waste retrieval slots. Two-layer defense: - Layer 1 (capture-time): Tags messages with deflection confidence 

## Exports (Public API)
- **detectDeflection** (function) — line 130
- **applyDeflectionPenalty** (function) — line 225
- **getConfig** (function) — line 255
- **updateConfig** (function) — line 259
- **__testing__** (const) — line 267

## Functions

### detectDeflection(content, role) [lines 130-211]
============================================================================
**Size:** 82 lines
**Assessment:** 🟡 Moderate length (82 lines).

### applyDeflectionPenalty(item, confidence) [lines 225-249]
Apply deflection penalty to a search result's scores.
**Size:** 25 lines
**Assessment:** ✅ Clean.

### getConfig() [lines 255-257]
============================================================================
**Size:** 3 lines
**Assessment:** ✅ Clean.

### updateConfig(updates) [lines 259-261]
**Size:** 3 lines
**Assessment:** ✅ Clean.

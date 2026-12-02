# mcp/src/lib/intent-classifier.js

**Lines:** 316 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** javascript

## Purpose
Ported from src/intent-classifier.js — keep in sync Pure function: zero browser deps, only regex + string scoring (~0.06ms)

## Exports (Public API)
- **scoreDirective** (function) — line 48
- **scoreMemoryReference** (function) — line 108
- **scoreContentDensity** (function) — line 134
- **scoreQuestionStructure** (function) — line 162
- **scorePersonalReference** (function) — line 182
- **scoreTemporalReference** (function) — line 204
- **scoreSynthesisIntent** (function) — line 226
- **classifyIntent** (function) — line 250

## Functions

### scoreDirective(message, len) [lines 48-77]
**Size:** 30 lines
**Assessment:** ✅ Clean.

### scoreMemoryReference(message) [lines 108-129]
**Size:** 22 lines
**Assessment:** ✅ Clean.

### scoreContentDensity(message) [lines 134-157]
S3: Content Density (0.0 – 1.0)
**Size:** 24 lines
**Assessment:** ✅ Clean.

### scoreQuestionStructure(message) [lines 162-177]
S4: Question Structure (0.0 – 1.0)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### scorePersonalReference(message) [lines 182-199]
S5: Personal Reference (0.0 – 1.0)
**Size:** 18 lines
**Assessment:** ✅ Clean.

### scoreTemporalReference(message) [lines 204-221]
S6: Temporal Reference (0.0 – 1.0)
**Size:** 18 lines
**Assessment:** ✅ Clean.

### scoreSynthesisIntent(message) [lines 226-241]
S7: Synthesis Intent (0.0 – 1.0)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### result(intent, confidenceThreshold, reason, scores = null) [lines 246-248]
===== COMPOSITE CLASSIFICATION =====
**Size:** 3 lines
**Assessment:** ✅ Clean.

### classifyIntent(message) [lines 250-315]
**Size:** 66 lines
**Assessment:** 🟡 Moderate length (66 lines).

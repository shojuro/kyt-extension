# src/intent-classifier.js

**Lines:** 493 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript, supabase

## Purpose
Intent Classifier v2 — Scored Heuristic System Replaces v1 (pure regex binary matching) with multi-signal scoring. Each message is scored on 6 dimensions; composite score determines classification AND per-message confidence threshold. Returns one of three intents: SKIP    — no injection, pipeline do

## Exports (Public API)
- **scoreDirective** (function) — line 63
- **scoreMemoryReference** (function) — line 138
- **scoreContentDensity** (function) — line 171
- **scoreQuestionStructure** (function) — line 210
- **scorePersonalReference** (function) — line 235
- **scoreTemporalReference** (function) — line 272
- **scoreCodeSignal** (function) — line 319
- **scoreSynthesisIntent** (function) — line 342
- **classifyIntent** (function) — line 387

## Functions

### scoreDirective(message, len) [lines 63-102]
@param {string} message - Trimmed, lowercased message
**Size:** 40 lines
**Assessment:** ✅ Clean.

### scoreMemoryReference(message) [lines 138-161]
@param {string} message - Trimmed, lowercased message
**Size:** 24 lines
**Assessment:** ✅ Clean.

### scoreContentDensity(message) [lines 171-200]
S3: Content Density (0.0 – 1.0)
**Size:** 30 lines
**Assessment:** ✅ Clean.

### scoreQuestionStructure(message) [lines 210-225]
S4: Question Structure (0.0 – 1.0)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### scorePersonalReference(message) [lines 235-262]
S5: Personal Reference (0.0 – 1.0)
**Size:** 28 lines
**Assessment:** ✅ Clean.

### scoreTemporalReference(message) [lines 272-289]
S6: Temporal Reference (0.0 – 1.0)
**Size:** 18 lines
**Assessment:** ✅ Clean.

### scoreCodeSignal(message) [lines 319-336]
@param {string} message - Trimmed, lowercased message
**Size:** 18 lines
**Assessment:** ✅ Clean.

### scoreSynthesisIntent(message) [lines 342-357]
S8: Synthesis Intent (0.0 – 1.0)
**Size:** 16 lines
**Assessment:** ✅ Clean.

### result(intent, confidenceThreshold, reason, scores = null) [lines 369-371]
===== COMPOSITE CLASSIFICATION =====
**Size:** 3 lines
**Assessment:** ✅ Clean.

### classifyIntent(message) [lines 387-492]
Classifies user message intent for memory retrieval gating.
**Size:** 106 lines
**Assessment:** 🟡 Long (106 lines). Consider extracting sub-routines.

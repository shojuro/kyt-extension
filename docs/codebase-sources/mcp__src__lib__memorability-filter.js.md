# mcp/src/lib/memorability-filter.js

**Lines:** 110 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** javascript

## Purpose
Memorability Filter for Session Ingestion Scores each turn on whether it has lasting value for memory storage. Reuses signal scoring from intent-classifier.js but with different weighting and additional patterns specific to ingestion filtering. Threshold: 0.25 (generous — keep anything with moderate

## Exports (Public API)
- **MEMORABILITY_THRESHOLD** (const) — line 38
- **scoreMemorability** (function) — line 45
- **filterForMemorability** (function) — line 96

## Functions

### scoreMemorability(turn) [lines 45-89]
Score a turn's memorability (0.0 - 1.0)
**Size:** 45 lines
**Assessment:** ✅ Clean.

### filterForMemorability(turns) [lines 96-109]
Filter turns to only those worth remembering.
**Size:** 14 lines
**Assessment:** ✅ Clean.

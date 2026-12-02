# src/haiku-tiebreaker.js

**Lines:** 99 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-storage, javascript, rate-limiting

## Purpose
Haiku Tiebreaker — Layer 2 Intent Classification Calls the classify_intent edge function to get a Haiku 4.5 tiebreaker for messages that the v2 heuristic classified as PASSIVE (ambiguous). IMPORTANT (MV3): All imports must be static. No dynamic import(). Exports: classifyWithHaiku(message, heuristic

## Dependencies
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **classifyWithHaiku** (function) — line 28
- **isHaikuEnabled** (function) — line 74

## Functions

### classifyWithHaiku(message, heuristicScores, reason) [lines 28-66]
Calls the classify_intent edge function to get a Haiku tiebreaker
**Size:** 39 lines
**Assessment:** ✅ Clean.

### isHaikuEnabled() [lines 74-78]
── Feature toggle ──
**Size:** 5 lines
**Assessment:** ✅ Clean.

### checkDailyLimit() [lines 82-87]
── Rate limiting (client-side, per calendar day) ──
**Size:** 6 lines
**Assessment:** ✅ Clean.

### incrementDailyCount() [lines 89-98]
**Size:** 10 lines
**Assessment:** ✅ Clean.

# src/turn-limiter.js

**Lines:** 79 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-storage, javascript

## Purpose
Turn Limiter Module Tracks daily turn usage per tier, stored in chrome.storage.local. Key: kyt_daily_turns = { date: "2026-03-17", count: 14 } Lazy reset: if stored date !== today, resets count to 0. No midnight alarm — MV3 service workers can't rely on alarms firing exactly. /

## Exports (Public API)
- **checkTurnLimit** (function) — line 52
- **incrementTurnCount** (function) — line 63
- **getTurnUsage** (function) — line 74

## Functions

### getTodayDate() [lines 19-21]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### readTurnData() [lines 27-37]
Read current turn data, lazy-resetting if date changed.
**Size:** 11 lines
**Assessment:** ✅ Clean.

### getCachedTier() [lines 43-46]
Get the user's cached tier from storage.
**Size:** 4 lines
**Assessment:** ✅ Clean.

### checkTurnLimit() [lines 52-57]
Check if the user can still capture turns today.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### incrementTurnCount() [lines 63-68]
Increment the daily turn count. Call after a successful save.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### getTurnUsage() [lines 74-78]
Read-only turn usage for popup display.
**Size:** 5 lines
**Assessment:** ✅ Clean.

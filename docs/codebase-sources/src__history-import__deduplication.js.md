# src/history-import/deduplication.js

**Lines:** 74 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** deduplication, javascript

## Purpose
@typedef {import('./types.js').Message} Message /

## Exports (Public API)
- **deduplicateMessages** (function) — line 17

## Functions

### deduplicateMessages(messages, userId) [lines 17-46]
@typedef {import('./types.js').Message} Message
**Size:** 30 lines
**Assessment:** ✅ Clean.

### createMessageHash(msg) [lines 53-58]
Create message hash
**Size:** 6 lines
**Assessment:** ✅ Clean.

### simpleHash(str) [lines 65-73]
Simple hash function
**Size:** 9 lines
**Assessment:** ✅ Clean.

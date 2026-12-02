# src/memory-mode.js

**Lines:** 60 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-storage, javascript

## Purpose
Memory Mode Module Controls capture and injection behavior per-device. Modes: full       — capture + inject (default) clean_room — capture only, no injection incognito  — no capture, no injection Stored in chrome.storage.local (client-side only, not in DB). /

## Exports (Public API)
- **MEMORY_MODE_KEY** (const) — line 13
- **VALID_MODES** (const) — line 14
- **DEFAULT_MODE** (const) — line 15
- **getMemoryMode** (function) — line 21
- **setMemoryMode** (function) — line 31
- **updateBadge** (function) — line 44

## Functions

### getMemoryMode() [lines 21-25]
Get current memory mode from storage.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### setMemoryMode(mode) [lines 31-38]
Set memory mode. Validates input and updates badge.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### updateBadge(mode) [lines 44-58]
Update extension badge to reflect current mode.
**Size:** 15 lines
**Assessment:** ✅ Clean.

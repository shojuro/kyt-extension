# mcp/src/lib/config.js

**Lines:** 54 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** javascript

## Dependencies
- `fs` (external): readFileSync, writeFileSync, mkdirSync, existsSync
- `path` (external): join
- `os` (external): homedir

## Exports (Public API)
- **getMemoryMode** (function) — line 28
- **setMemoryMode** (function) — line 33
- **getActiveProjectId** (function) — line 40
- **getIngestedSessions** (function) — line 45
- **markSessionIngested** (function) — line 49

## Functions

### ensureKytDir() [lines 9-13]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### readJson(path, fallback) [lines 15-21]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### writeJson(path, data) [lines 23-26]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getMemoryMode() [lines 28-31]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### setMemoryMode(mode) [lines 33-38]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### getActiveProjectId() [lines 40-43]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getIngestedSessions() [lines 45-47]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### markSessionIngested(sessionId, messageCount) [lines 49-53]
**Size:** 5 lines
**Assessment:** ✅ Clean.

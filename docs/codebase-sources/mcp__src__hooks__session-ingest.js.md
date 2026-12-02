# mcp/src/hooks/session-ingest.js

**Lines:** 302 | **Language:** JavaScript | **Subsystem:** mcp-hooks
**Tags:** anthropic, fetch-api, javascript, supabase

## Dependencies
- `fs` (external): readFileSync, existsSync, mkdirSync, writeFileSync
- `path` (external): join, dirname
- `os` (external): homedir
- `url` (external): fileURLToPath

## Functions

### getMemoryMode() [lines 20-27]
--- Inline helpers (avoid heavy imports for speed) ---
**Size:** 8 lines
**Assessment:** ✅ Clean.

### loadEnv() [lines 29-57]
**Size:** 29 lines
**Assessment:** ✅ Clean.

### getIngestedSessions() [lines 59-66]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### markSessionIngested(sessionId, count) [lines 68-75]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### isUnmemorable(turn) [lines 78-88]
Inline memorability filter (avoids heavy import for hook speed)
**Size:** 11 lines
**Assessment:** ✅ Clean.

### parseSessionJsonl(filePath) [lines 90-135]
**Size:** 46 lines
**Assessment:** ✅ Clean.

### debugLog(msg) [lines 137-144]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### main() [lines 146-299]
**Size:** 154 lines
**Assessment:** 🟡 Long (154 lines). Consider extracting sub-routines.

### memorableTurns(newTurns.filter(t) [lines 215-219]
Filter out unmemorable turns (noise reduction)
**Size:** 5 lines
**Assessment:** ✅ Clean.

### fetchTimeout(setTimeout(() [lines 256-267]
**Size:** 12 lines
**Assessment:** ✅ Clean.

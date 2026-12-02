# mcp/src/hooks/catch-up-ingest.js

**Lines:** 253 | **Language:** JavaScript | **Subsystem:** mcp-hooks
**Tags:** anthropic, fetch-api, javascript, supabase

## Dependencies
- `fs` (external): readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, statSync, unlinkSync
- `path` (external): join, dirname
- `os` (external): homedir
- `url` (external): fileURLToPath

## Functions

### log(msg) [lines 20-25]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### loadEnv() [lines 27-49]
**Size:** 23 lines
**Assessment:** ✅ Clean.

### getIngestedSessions() [lines 51-54]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### markSessionIngested(sessionId, count) [lines 56-63]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### isUnmemorable(turn) [lines 65-74]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### parseSessionJsonl(filePath) [lines 76-111]
**Size:** 36 lines
**Assessment:** ✅ Clean.

### main() [lines 113-250]
**Size:** 138 lines
**Assessment:** 🟡 Long (138 lines). Consider extracting sub-routines.
**Assessment:** 🟡 6 try/catch blocks. Consider consolidating error handling.

### memorableTurns(turns.filter(t) [lines 180-185]
**Size:** 6 lines
**Assessment:** ✅ Clean.

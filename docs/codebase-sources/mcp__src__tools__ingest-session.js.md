# mcp/src/tools/ingest-session.js

**Lines:** 233 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** anthropic, javascript, supabase

## Dependencies
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/config.js` (local): getMemoryMode
- `../lib/config.js` (local): getIngestedSessions, markSessionIngested
- `../lib/memorability-filter.js` (local): filterForMemorability

## Exports (Public API)
- **INGEST_SESSION_SCHEMA** (const) — line 13
- **ingestSession** (function) — line 28

## Functions

### ingestSession({ sessionId, all = false, force = false }) [lines 28-75]
**Size:** 48 lines
**Assessment:** ✅ Clean.

### ingestOneSession(filePath, sessionId, force = false) [lines 77-171]
**Size:** 95 lines
**Assessment:** 🟡 Moderate length (95 lines).

### ingestAllSessions(projectDirs, force = false) [lines 173-232]
**Size:** 60 lines
**Assessment:** 🟡 Moderate length (60 lines).

### indexSids(new Set(index.map(s) [lines 182-191]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### indexEntry(index.find(s) [lines 197-217]
**Size:** 21 lines
**Assessment:** ✅ Clean.

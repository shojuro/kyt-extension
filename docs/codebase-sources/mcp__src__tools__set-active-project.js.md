# mcp/src/tools/set-active-project.js

**Lines:** 99 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** javascript, supabase

## Dependencies
- `fs` (external): readFileSync, writeFileSync, existsSync, mkdirSync
- `path` (external): join
- `os` (external): homedir
- `../lib/supabase-client.js` (local): getUserId, getSupabaseClient

## Exports (Public API)
- **SET_ACTIVE_PROJECT_SCHEMA** (const) — line 6
- **setActiveProject** (function) — line 12

## Functions

### setActiveProject({ projectId, projectName, pin }) [lines 12-68]
**Size:** 57 lines
**Assessment:** 🟡 Moderate length (57 lines).

### writeConfig(projectId, projectName) [lines 70-98]
**Size:** 29 lines
**Assessment:** ✅ Clean.

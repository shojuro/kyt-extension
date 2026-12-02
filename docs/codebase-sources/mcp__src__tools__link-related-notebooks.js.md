# mcp/src/tools/link-related-notebooks.js

**Lines:** 163 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: link_related_notebooks Find notebooks related to a given notebook via title similarity and shared entities (for linked notebooks). /

## Dependencies
- `../lib/notebooklm-client.js` (local): listNotebooks, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-config.js` (local): getAllMappings, getNotebookMapping
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId

## Exports (Public API)
- **linkRelatedNotebooksHandler** (function) — line 20

## Functions

### linkRelatedNotebooksHandler({ notebookId, maxResults = 5, passphrase }) [lines 20-162]
**Size:** 143 lines
**Assessment:** 🟡 Long (143 lines). Consider extracting sub-routines.

### notebooks(await getCachedNotebooks(() [lines 47-55]
1. Get target notebook info
**Size:** 9 lines
**Assessment:** ✅ Clean.

### target(notebooks.find(n) [lines 48-55]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### otherNotebooks(notebooks.filter(n) [lines 70-115]
3. Title scoring against all OTHER notebooks
**Size:** 46 lines
**Assessment:** ✅ Clean.

### entityIds(entityResult.map(e) [lines 98-111]
**Size:** 14 lines
**Assessment:** ✅ Clean.

# mcp/src/tools/search-across-notebooks.js

**Lines:** 239 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: search_across_notebooks Discovers relevant notebooks via title matching + entity graph, then queries each with askQuestion. Returns per-notebook answers with provenance and citations. /

## Dependencies
- `../lib/notebooklm-client.js` (local): listNotebooks, askQuestion, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-config.js` (local): getAllMappings, getNotebookMapping
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/notebooklm-sanitizer.js` (local): sanitize, detectInjection, wrapWithProvenance

## Exports (Public API)
- **searchAcrossNotebooksHandler** (function) — line 22

## Functions

### allNotebooks(await getCachedNotebooks(() [lines 56-62]
Skip discovery — use provided IDs
**Size:** 7 lines
**Assessment:** ✅ Clean.

### nbMap(new Map(allNotebooks.map(n) [lines 57-62]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### notebooks(await getCachedNotebooks(() [lines 65-73]
Run discovery
**Size:** 9 lines
**Assessment:** ✅ Clean.

### entityIds(entityResult.map(e) [lines 96-109]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### allNotebooks(await getCachedNotebooks(() [lines 160-185]
**Size:** 26 lines
**Assessment:** ✅ Clean.

### saved(results.filter(r) [lines 225-226]
**Size:** 2 lines
**Assessment:** ✅ Clean.

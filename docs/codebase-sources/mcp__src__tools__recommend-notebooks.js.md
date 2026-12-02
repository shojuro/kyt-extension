# mcp/src/tools/recommend-notebooks.js

**Lines:** 149 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: recommend_notebooks Lightweight notebook discovery — no NLM queries. Returns ranked notebook suggestions with relevance reasons. Fast: ~200ms cached, ~3-5s cold. /

## Dependencies
- `../lib/notebooklm-client.js` (local): listNotebooks, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-config.js` (local): getAllMappings
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId

## Exports (Public API)
- **recommendNotebooksHandler** (function) — line 21

## Functions

### recommendNotebooksHandler({ query, maxResults = 10, passphrase }) [lines 21-148]
**Size:** 128 lines
**Assessment:** 🟡 Long (128 lines). Consider extracting sub-routines.

### notebooks(await getCachedNotebooks(() [lines 48-55]
1. Get all notebooks (cached)
**Size:** 8 lines
**Assessment:** ✅ Clean.

### entityIds(entityResult.map(e) [lines 80-97]
Get entity IDs for graph walk
**Size:** 18 lines
**Assessment:** ✅ Clean.

### linkedNotebooks(new Set(mappings.map(m) [lines 118-121]
**Size:** 4 lines
**Assessment:** ✅ Clean.

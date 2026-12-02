# mcp/src/tools/list-notebooks.js

**Lines:** 72 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: list_notebooks Lists NotebookLM notebooks with optional K.Y.T. project mappings. /

## Dependencies
- `../lib/notebooklm-client.js` (local): listNotebooks, setPassphrase, hasPassphrase
- `../lib/notebooklm-config.js` (local): getAllMappings
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **listNotebooksHandler** (function) — line 11

## Functions

### listNotebooksHandler({ showMappings = true, passphrase }) [lines 11-71]
**Size:** 61 lines
**Assessment:** 🟡 Moderate length (61 lines).

### mappingsByNbId(new Map(mappings.map(m) [lines 36-42]
**Size:** 7 lines
**Assessment:** ✅ Clean.

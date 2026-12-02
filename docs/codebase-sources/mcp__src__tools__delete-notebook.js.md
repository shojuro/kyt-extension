# mcp/src/tools/delete-notebook.js

**Lines:** 48 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: delete_notebook Delete a NotebookLM notebook and clean up K.Y.T. mapping. /

## Dependencies
- `../lib/notebooklm-client.js` (local): deleteNotebook, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-config.js` (local): removeNotebookMapping

## Exports (Public API)
- **deleteNotebookHandler** (function) — line 11

## Functions

### deleteNotebookHandler({ notebookId, passphrase }) [lines 11-47]
**Size:** 37 lines
**Assessment:** ✅ Clean.

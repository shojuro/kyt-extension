# mcp/src/tools/rename-notebook.js

**Lines:** 53 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: rename_notebook Rename a NotebookLM notebook and update local K.Y.T. mapping. /

## Dependencies
- `../lib/notebooklm-client.js` (local): renameNotebook, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-config.js` (local): getNotebookMapping, saveNotebookMapping

## Exports (Public API)
- **renameNotebookHandler** (function) — line 11

## Functions

### renameNotebookHandler({ notebookId, newTitle, passphrase }) [lines 11-52]
**Size:** 42 lines
**Assessment:** ✅ Clean.

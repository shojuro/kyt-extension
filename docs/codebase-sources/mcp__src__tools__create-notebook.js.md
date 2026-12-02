# mcp/src/tools/create-notebook.js

**Lines:** 88 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: create_notebook Creates a NotebookLM notebook and links it to a K.Y.T. project. /

## Dependencies
- `../lib/notebooklm-client.js` (local): createNotebook, setPassphrase, hasPassphrase
- `../lib/notebooklm-config.js` (local): saveNotebookMapping, getNotebookForProject
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/config.js` (local): getActiveProjectId

## Exports (Public API)
- **createNotebookHandler** (function) — line 12

## Functions

### createNotebookHandler({ title, projectId, passphrase }) [lines 12-87]
**Size:** 76 lines
**Assessment:** 🟡 Moderate length (76 lines).

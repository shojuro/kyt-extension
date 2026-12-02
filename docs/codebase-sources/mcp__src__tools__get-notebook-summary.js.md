# mcp/src/tools/get-notebook-summary.js

**Lines:** 98 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: get_notebook_summary Get an AI-generated summary of a NotebookLM notebook's sources. Optionally saves to K.Y.T. as research content. /

## Dependencies
- `../lib/notebooklm-client.js` (local): getNotebookSummary, setPassphrase, hasPassphrase
- `../lib/notebooklm-config.js` (local): getNotebookForProject, getNotebookMapping
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/config.js` (local): getActiveProjectId
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/notebooklm-sanitizer.js` (local): sanitize, wrapWithProvenance

## Exports (Public API)
- **getNotebookSummaryHandler** (function) — line 15

## Functions

### getNotebookSummaryHandler({ notebookId, saveToKyt = false, projectId, passphrase }) [lines 15-97]
**Size:** 83 lines
**Assessment:** 🟡 Moderate length (83 lines).

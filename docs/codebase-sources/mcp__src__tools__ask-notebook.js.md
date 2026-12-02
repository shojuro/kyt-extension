# mcp/src/tools/ask-notebook.js

**Lines:** 156 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: ask_notebook Ask a question to a NotebookLM notebook. Optionally saves the cited answer back to K.Y.T. as content_type: 'research'. /

## Dependencies
- `../lib/notebooklm-client.js` (local): askQuestion, setPassphrase, hasPassphrase
- `../lib/notebooklm-config.js` (local): getNotebookForProject, getNotebookMapping
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/config.js` (local): getActiveProjectId
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/notebooklm-sanitizer.js` (local): sanitize, wrapWithProvenance, detectInjection

## Exports (Public API)
- **askNotebookHandler** (function) — line 15

## Functions

### askNotebookHandler({ question, notebookId, saveToKyt = true, projectId, passphrase }) [lines 15-155]
**Size:** 141 lines
**Assessment:** 🟡 Long (141 lines). Consider extracting sub-routines.

### citationLines(citations.map((c, i) [lines 73-74]
Format citations
**Size:** 2 lines
**Assessment:** ✅ Clean.

# mcp/src/tools/update-notebook-note.js

**Lines:** 53 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: update_notebook_note Update a note's title and/or content in a NotebookLM notebook. /

## Dependencies
- `../lib/notebooklm-client.js` (local): updateNote, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **updateNotebookNoteHandler** (function) — line 10

## Functions

### updateNotebookNoteHandler({ notebookId, noteId, title, content, passphrase }) [lines 10-52]
**Size:** 43 lines
**Assessment:** ✅ Clean.

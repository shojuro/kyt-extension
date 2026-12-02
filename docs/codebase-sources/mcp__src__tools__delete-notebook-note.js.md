# mcp/src/tools/delete-notebook-note.js

**Lines:** 45 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: delete_notebook_note Delete a note from a NotebookLM notebook (soft delete). /

## Dependencies
- `../lib/notebooklm-client.js` (local): deleteNote, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **deleteNotebookNoteHandler** (function) — line 10

## Functions

### deleteNotebookNoteHandler({ notebookId, noteId, passphrase }) [lines 10-44]
**Size:** 35 lines
**Assessment:** ✅ Clean.

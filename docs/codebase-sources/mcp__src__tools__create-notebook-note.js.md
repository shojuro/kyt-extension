# mcp/src/tools/create-notebook-note.js

**Lines:** 50 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: create_notebook_note Create a note in a NotebookLM notebook. Named create_notebook_note to disambiguate from K.Y.T.'s save_note. /

## Dependencies
- `../lib/notebooklm-client.js` (local): createNote, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **createNotebookNoteHandler** (function) — line 11

## Functions

### createNotebookNoteHandler({ notebookId, title, content, passphrase }) [lines 11-49]
**Size:** 39 lines
**Assessment:** ✅ Clean.

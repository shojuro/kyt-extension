# mcp/src/tools/add-source.js

**Lines:** 83 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: add_source Add a source to a NotebookLM notebook (text, URL, YouTube, or Google Drive). /

## Dependencies
- `../lib/notebooklm-client.js` (local): addSource, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **addSourceHandler** (function) — line 10

## Functions

### addSourceHandler({ notebookId, sourceType, title, content, url, fileId, mimeType, passphrase }) [lines 10-82]
**Size:** 73 lines
**Assessment:** 🟡 Moderate length (73 lines).

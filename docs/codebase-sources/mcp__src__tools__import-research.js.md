# mcp/src/tools/import-research.js

**Lines:** 49 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: import_research Import research results as sources into a NotebookLM notebook. /

## Dependencies
- `../lib/notebooklm-client.js` (local): importResearch, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **importResearchHandler** (function) — line 10

## Functions

### importResearchHandler({ notebookId, taskId, sources, passphrase }) [lines 10-48]
**Size:** 39 lines
**Assessment:** ✅ Clean.

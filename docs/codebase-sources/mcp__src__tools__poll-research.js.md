# mcp/src/tools/poll-research.js

**Lines:** 69 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: poll_research Poll the status of a research task in a NotebookLM notebook. /

## Dependencies
- `../lib/notebooklm-client.js` (local): pollResearch, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-sanitizer.js` (local): sanitize

## Exports (Public API)
- **pollResearchHandler** (function) — line 11

## Functions

### pollResearchHandler({ notebookId, passphrase }) [lines 11-68]
**Size:** 58 lines
**Assessment:** 🟡 Moderate length (58 lines).

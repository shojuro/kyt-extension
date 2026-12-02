# mcp/src/tools/start-research.js

**Lines:** 135 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: start_research Start a research task in a NotebookLM notebook (fast or deep). Optionally saves summary to K.Y.T. /

## Dependencies
- `../lib/notebooklm-client.js` (local): startResearch, pollResearch, importResearch, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/notebooklm-sanitizer.js` (local): sanitize, wrapWithProvenance
- `../lib/notebooklm-config.js` (local): getNotebookMapping

## Exports (Public API)
- **startResearchHandler** (function) — line 14

## Functions

### webSources(finalResult.sources.filter(s) [lines 77-86]
**Size:** 10 lines
**Assessment:** ✅ Clean.

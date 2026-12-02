# mcp/src/tools/generate-mind-map.js

**Lines:** 95 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: generate_mind_map Generate a mind map from selected sources in a NotebookLM notebook. /

## Dependencies
- `../lib/notebooklm-client.js` (local): generateMindMap, listSources, getCachedSourceIds, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **generateMindMapHandler** (function) — line 10

## Functions

### generateMindMapHandler({ notebookId, sourceIds, passphrase }) [lines 10-94]
**Size:** 85 lines
**Assessment:** 🟡 Moderate length (85 lines).

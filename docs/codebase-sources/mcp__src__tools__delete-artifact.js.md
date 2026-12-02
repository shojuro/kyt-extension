# mcp/src/tools/delete-artifact.js

**Lines:** 45 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: delete_artifact Delete an artifact from a NotebookLM notebook. /

## Dependencies
- `../lib/notebooklm-client.js` (local): deleteArtifact, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured

## Exports (Public API)
- **deleteArtifactHandler** (function) — line 10

## Functions

### deleteArtifactHandler({ notebookId, artifactId, passphrase }) [lines 10-44]
**Size:** 35 lines
**Assessment:** ✅ Clean.

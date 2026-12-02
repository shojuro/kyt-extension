# mcp/src/tools/get-artifact-content.js

**Lines:** 69 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript

## Purpose
MCP tool: get_artifact_content Get the content of a NotebookLM artifact (quiz data, interactive HTML, etc.). /

## Dependencies
- `../lib/notebooklm-client.js` (local): getArtifactContent, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/notebooklm-sanitizer.js` (local): sanitize

## Exports (Public API)
- **getArtifactContentHandler** (function) — line 11

## Functions

### getArtifactContentHandler({ notebookId, artifactId, passphrase }) [lines 11-68]
**Size:** 58 lines
**Assessment:** 🟡 Moderate length (58 lines).

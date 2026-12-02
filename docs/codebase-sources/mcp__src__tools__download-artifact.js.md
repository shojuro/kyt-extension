# mcp/src/tools/download-artifact.js

**Lines:** 236 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** javascript, supabase

## Purpose
MCP tool: download_artifact Download a NotebookLM artifact via the Python CLI. Text artifacts (report, mind map, data table, quiz, flashcards) return content inline. Binary artifacts (audio, video, slide deck, infographic) download to disk. Optionally saves text content to K.Y.T. as research. /

## Dependencies
- `fs` (external): existsSync, mkdirSync, readFileSync, statSync
- `path` (external): join, resolve, basename
- `os` (external): homedir
- `child_process` (external): execFileSync
- `../lib/notebooklm-client.js` (local): setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/config.js` (local): getActiveProjectId
- `../lib/notebooklm-sanitizer.js` (local): sanitize, wrapWithProvenance
- `../lib/notebooklm-config.js` (local): getNotebookMapping

## Exports (Public API)
- **downloadArtifactHandler** (function) — line 59

## Functions

### sanitizeFilename(name) [lines 39-45]
Sanitize a string for use as a filename.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### validatePath(outputPath, baseDir) [lines 50-57]
Validate output path — must be under allowed base dir, no traversal.
**Size:** 8 lines
**Assessment:** ✅ Clean.

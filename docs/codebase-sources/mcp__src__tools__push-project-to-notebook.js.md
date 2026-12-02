# mcp/src/tools/push-project-to-notebook.js

**Lines:** 266 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: push_project_to_notebook Exports K.Y.T. project conversations as NotebookLM sources. Groups by conversation_id, chunks at ~50K chars, tracks for incremental push. /

## Dependencies
- `../lib/notebooklm-client.js` (local): addTextSources, setPassphrase, hasPassphrase
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/config.js` (local): getActiveProjectId
- `../lib/supabase-client.js` (local): getSupabaseClient, getUserId

## Exports (Public API)
- **pushProjectToNotebookHandler** (function) — line 22

## Functions

### newPushedConvIds(new Set(toUpload.map(s) [lines 169-178]
Track pushed conversation IDs
**Size:** 10 lines
**Assessment:** ✅ Clean.

### formatConversation(turns) [lines 210-234]
Format a conversation's turns into readable text with speaker labels and timestamps.
**Size:** 25 lines
**Assessment:** ✅ Clean.

### fmt(d) [lines 228-230]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### chunkText(text, maxChars) [lines 239-265]
Chunk text at approximately maxChars, splitting at paragraph boundaries.
**Size:** 27 lines
**Assessment:** ✅ Clean.

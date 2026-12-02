# mcp/src/tools/get-conversation-history.js

**Lines:** 97 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** crypto, javascript, supabase

## Purpose
MCP tool: get_conversation_history Get conversation history from a NotebookLM notebook. Optionally saves to K.Y.T. as research content. /

## Dependencies
- `../lib/notebooklm-client.js` (local): getConversationHistory, setPassphrase, hasPassphrase
- `../lib/notebooklm-config.js` (local): getNotebookForProject, getNotebookMapping
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/config.js` (local): getActiveProjectId
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/notebooklm-sanitizer.js` (local): sanitize, wrapWithProvenance

## Exports (Public API)
- **getConversationHistoryHandler** (function) — line 15

## Functions

### getConversationHistoryHandler({ notebookId, limit = 20, saveToKyt = false, projectId, passphrase }) [lines 15-96]
**Size:** 82 lines
**Assessment:** 🟡 Moderate length (82 lines).

### content(turns.map(t) [lines 67-67]
**Size:** 1 lines
**Assessment:** ✅ Clean.

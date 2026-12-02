# mcp/src/tools/save-lesson.js

**Lines:** 128 | **Language:** JavaScript | **Subsystem:** mcp-tools
**Tags:** anthropic, embeddings, javascript, supabase

## Purpose
MCP tool: save_lesson Save a debugging lesson / non-obvious discovery to the K.Y.T. Lessons Learned notebook in NotebookLM. Dual-writes to K.Y.T. memory (Supabase) for cross-platform search AND to NotebookLM for structured querying. This is the "learning" mechanism — Claude Code calls this when it d

## Dependencies
- `../lib/notebooklm-client.js` (local): addSource, hasPassphrase, setPassphrase
- `../lib/notebooklm-config.js` (local): getLessonsNotebookId
- `../lib/notebooklm-auth.js` (local): isAuthConfigured
- `../lib/supabase-client.js` (local): callEdgeFunction, getUserId
- `../lib/config.js` (local): getActiveProjectId

## Exports (Public API)
- **saveLessonHandler** (function) — line 25

## Functions

### saveLessonHandler({ category, error, rootCause, solution, context, tags = [], passphrase }) [lines 25-127]
**Size:** 103 lines
**Assessment:** 🟡 Long (103 lines). Consider extracting sub-routines.

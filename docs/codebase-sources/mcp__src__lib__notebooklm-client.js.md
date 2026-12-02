# mcp/src/lib/notebooklm-client.js

**Lines:** 1652 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** crypto, fetch-api, javascript, rate-limiting, rls

## Purpose
NotebookLM API client. Async wrapper over the batchexecute RPC layer + auth. Methods: listNotebooks, createNotebook, addTextSource, askQuestion, deleteNotebook. All methods auto-retry once on 401/403 with fresh auth tokens. Security: Passphrase is held in memory only for the duration of the MCP serv

## Dependencies
- `node:crypto` (external): createHash
- `./notebooklm-auth.js` (local): getAuth, clearAuthCache, getEffectivePassphrase
- `fs` (external): readFileSync as _readFileSync, existsSync as _existsSync
- `path` (external): join as _join
- `os` (external): homedir as _homedir
- `child_process` (external): spawn as _spawn
- `path` (external): dirname as _dirname
- `url` (external): fileURLToPath as _fileURLToPath

## Exports (Public API)
- **setPassphrase** (function) — line 165
- **hasPassphrase** (function) — line 172
- **clearPassphrase** (function) — line 179
- **listNotebooks** (function) — line 334
- **createNotebook** (function) — line 367
- **addTextSource** (function) — line 397
- **addTextSources** (function) — line 444
- **askQuestion** (function) — line 483
- **deleteNotebook** (function) — line 631
- **addSource** (function) — line 646
- **listSources** (function) — line 699
- **getCachedSourceIds** (function) — line 761
- **invalidateSourceCache** (function) — line 774
- **deleteSource** (function) — line 807
- **getSourceContent** (function) — line 822
- **renameNotebook** (function) — line 866
- **getConversationHistory** (function) — line 879
- **getNotebookSummary** (function) — line 943
- **generateArtifact** (function) — line 1062
- **listArtifacts** (function) — line 1177
- **deleteArtifact** (function) — line 1217
- **getArtifactContent** (function) — line 1230
- **pollUntilDone** (function) — line 1285
- **startResearch** (function) — line 1304
- **pollResearch** (function) — line 1345
- **importResearch** (function) — line 1453
- **createNote** (function) — line 1473
- **listNotes** (function) — line 1511
- **updateNote** (function) — line 1571
- **deleteNote** (function) — line 1584
- **generateMindMap** (function) — line 1597

## Functions

### getBridgeToken() [lines 63-67]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### bridgeHeaders() [lines 69-74]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### ensureBridgeRunning() [lines 87-130]
Ensure the cookie bridge server is running.
**Size:** 44 lines
**Assessment:** ✅ Clean.

### generateSapisidHash(cookieHeader) [lines 140-148]
Generate Google SAPISIDHASH authorization header.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### setPassphrase(passphrase) [lines 165-167]
Set an explicit passphrase for this session (overrides auto-key and env var).
**Size:** 3 lines
**Assessment:** ✅ Clean.

### hasPassphrase() [lines 172-174]
Check if any passphrase source is available (explicit, auto-key, or env var).
**Size:** 3 lines
**Assessment:** ✅ Clean.

### clearPassphrase() [lines 179-181]
Clear the in-memory explicit passphrase.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### requirePassphrase() [lines 183-192]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### tryProxyRpc(methodId, params, opts = {}) [lines 200-246]
Try to make an RPC call via the browser proxy (content script on NLM tab).
**Size:** 47 lines
**Assessment:** ✅ Clean.

### rpcCall(methodId, params, opts = {}) [lines 259-316]
Make an authenticated batchexecute RPC call.
**Size:** 58 lines
**Assessment:** 🟡 Moderate length (58 lines).

### sleep(ms) [lines 321-323]
Sleep helper with exponential backoff.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### listNotebooks() [lines 334-359]
============================================================================
**Size:** 26 lines
**Assessment:** ✅ Clean.

### createNotebook(title) [lines 367-387]
Create a new notebook.
**Size:** 21 lines
**Assessment:** ✅ Clean.

### addTextSource(notebookId, title, content) [lines 397-434]
Add a text source to a notebook.
**Size:** 38 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 413-423]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### addTextSources(notebookId, sources, onProgress) [lines 444-474]
Add multiple text sources with delay between uploads.
**Size:** 31 lines
**Assessment:** ✅ Clean.

### askQuestion(notebookId, question) [lines 483-623]
Ask a question to a notebook.
**Size:** 141 lines
**Assessment:** 🟡 Long (141 lines). Consider extracting sub-routines.

### deleteNotebook(notebookId) [lines 631-633]
Delete a notebook.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### addSource(notebookId, source) [lines 646-691]
============================================================================
**Size:** 46 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 673-683]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### listSources(notebookId) [lines 699-752]
List sources in a notebook.
**Size:** 54 lines
**Assessment:** 🟡 Moderate length (54 lines).

### getCachedSourceIds(notebookId) [lines 761-766]
Get cached source IDs for a notebook (no RPC call).
**Size:** 6 lines
**Assessment:** ✅ Clean.

### invalidateSourceCache(notebookId) [lines 774-776]
Invalidate the source cache for a notebook.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### detectSourceType(src) [lines 781-788]
Detect source type from the raw source array.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### extractSourceUrl(src) [lines 793-798]
Extract URL from a source array if present.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### deleteSource(notebookId, sourceId) [lines 807-813]
Delete a source from a notebook.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### getSourceContent(notebookId, sourceId) [lines 822-837]
Get the full text content of a source.
**Size:** 16 lines
**Assessment:** ✅ Clean.

### extractTextBlocks(obj, depth = 0) [lines 842-853]
Recursively extract text from nested arrays (source content blocks).
**Size:** 12 lines
**Assessment:** ✅ Clean.

### renameNotebook(notebookId, newTitle) [lines 866-870]
============================================================================
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getConversationHistory(notebookId, limit = 20) [lines 879-935]
Get conversation history for a notebook.
**Size:** 57 lines
**Assessment:** 🟡 Moderate length (57 lines).

### walk(obj, depth) [lines 888-898]
Nested: [[[conv_id]]] or similar
**Size:** 11 lines
**Assessment:** ✅ Clean.

### getNotebookSummary(notebookId) [lines 943-962]
Get a notebook summary.
**Size:** 20 lines
**Assessment:** ✅ Clean.

### buildArtifactParams(typeCode, sourceIds, options = {}) [lines 971-1051]
============================================================================
**Size:** 81 lines
**Assessment:** 🟡 Moderate length (81 lines).

### tripleNested(sourceIds.map(id) [lines 972-1050]
**Size:** 79 lines
**Assessment:** 🟡 Moderate length (79 lines).

### doubleNested(sourceIds.map(id) [lines 973-1050]
**Size:** 78 lines
**Assessment:** 🟡 Moderate length (78 lines).

### generateArtifact(notebookId, typeCode, sourceIds, options = {}) [lines 1062-1088]
Generate an artifact in a notebook.
**Size:** 27 lines
**Assessment:** ✅ Clean.

### extractIds(obj, depth = 0) [lines 1091-1097]
Extract string IDs from nested response arrays. */
**Size:** 7 lines
**Assessment:** ✅ Clean.

### generateArtifactViaCli(notebookId, typeCode, sourceIds, options = {}) [lines 1114-1169]
Fall back to the Python notebooklm-py CLI for artifact generation.
**Size:** 56 lines
**Assessment:** 🟡 Moderate length (56 lines).

### listArtifacts(notebookId) [lines 1177-1208]
List artifacts in a notebook.
**Size:** 32 lines
**Assessment:** ✅ Clean.

### deleteArtifact(notebookId, artifactId) [lines 1217-1221]
Delete an artifact from a notebook.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getArtifactContent(notebookId, artifactId) [lines 1230-1272]
Get artifact content (interactive HTML for quiz/flashcards, or metadata).
**Size:** 43 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 1244-1255]
Walk for HTML string
**Size:** 12 lines
**Assessment:** ✅ Clean.

### pollUntilDone(checkFn, { maxWaitMs = 120_000, intervalMs = 5_000 } = {}) [lines 1285-1293]
============================================================================
**Size:** 9 lines
**Assessment:** ✅ Clean.

### startResearch(notebookId, query, sourceType = 1, deep = false) [lines 1304-1337]
Start a research task (fast or deep).
**Size:** 34 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 1322-1332]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### pollResearch(notebookId, targetTaskId = null) [lines 1345-1443]
Poll research task status.
**Size:** 99 lines
**Assessment:** 🟡 Moderate length (99 lines).

### inProgress(tasks.find(t) [lines 1395-1401]
Prefer in-progress task, then most recently completed
**Size:** 7 lines
**Assessment:** ✅ Clean.

### importResearch(notebookId, taskId, sources) [lines 1453-1459]
Import research results as sources into a notebook.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### sourceArray(sources.map(s) [lines 1454-1458]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### createNote(notebookId, title, content) [lines 1473-1503]
============================================================================
**Size:** 31 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 1481-1491]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### listNotes(notebookId) [lines 1511-1560]
List notes and mind maps in a notebook.
**Size:** 50 lines
**Assessment:** ✅ Clean.

### updateNote(notebookId, noteId, title, content) [lines 1571-1575]
Update a note's title and/or content.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### deleteNote(notebookId, noteId) [lines 1584-1588]
Delete a note (soft delete).
**Size:** 5 lines
**Assessment:** ✅ Clean.

### generateMindMap(notebookId, sourceIds) [lines 1597-1651]
Generate a mind map for selected sources.
**Size:** 55 lines
**Assessment:** 🟡 Moderate length (55 lines).

### tripleNested(sourceIds.map(id) [lines 1598-1615]
**Size:** 18 lines
**Assessment:** ✅ Clean.

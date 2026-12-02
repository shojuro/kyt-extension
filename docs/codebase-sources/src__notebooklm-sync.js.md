# src/notebooklm-sync.js

**Lines:** 537 | **Language:** JavaScript | **Subsystem:** sync
**Tags:** chrome-alarms, chrome-storage, fetch-api, javascript, rate-limiting, rls, supabase

## Purpose
NotebookLM background sync module for the Chrome extension. Zero-config for the user: 1. User enables "NotebookLM Sync" toggle in popup 2. Extension reads Google cookies via chrome.cookies API (user is already signed in) 3. Extension auto-creates a notebook and pushes conversations periodically Secu

## Dependencies
- `./api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **checkGoogleSignIn** (function) — line 208
- **verifyAccess** (function) — line 220
- **syncToNotebookLM** (function) — line 323
- **enableSync** (function) — line 493
- **disableSync** (function) — line 503
- **isSyncEnabled** (function) — line 512
- **getSyncStatus** (function) — line 520

## Functions

### getGoogleCookies() [lines 59-82]
Read Google auth cookies via chrome.cookies API.
**Size:** 24 lines
**Assessment:** ✅ Clean.

### fetchTokens(cookieHeader) [lines 88-107]
Fetch CSRF token and session ID from NotebookLM homepage.
**Size:** 20 lines
**Assessment:** ✅ Clean.

### getAuth(forceRefresh = false) [lines 113-120]
Get authenticated session. Reads cookies at runtime, fetches tokens.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### encodeRpc(methodId, params) [lines 124-126]
--- RPC helpers ---
**Size:** 3 lines
**Assessment:** ✅ Clean.

### parseChunked(text) [lines 128-148]
**Size:** 21 lines
**Assessment:** ✅ Clean.

### decodeRpcResponse(responseText, methodId) [lines 150-152]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### rpcCall(methodId, params, sourcePath) [lines 169-201]
**Size:** 33 lines
**Assessment:** ✅ Clean.

### checkGoogleSignIn() [lines 208-215]
--- Public API ---
**Size:** 8 lines
**Assessment:** ✅ Clean.

### verifyAccess() [lines 220-227]
Verify NotebookLM access works end-to-end.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### listNotebooks() [lines 232-246]
List notebooks.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### createNotebook(title) [lines 251-257]
Create a notebook.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### addSource(notebookId, title, content) [lines 262-268]
Add a text source to a notebook.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### getSyncState() [lines 273-284]
Get or load sync state from chrome.storage.local.
**Size:** 12 lines
**Assessment:** ✅ Clean.

### saveSyncState(state) [lines 286-288]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### ensureNotebook(state) [lines 293-315]
Get or create the K.Y.T. notebook.
**Size:** 23 lines
**Assessment:** ✅ Clean.

### syncToNotebookLM() [lines 323-394]
Main sync function — called by the alarm handler.
**Size:** 72 lines
**Assessment:** 🟡 Moderate length (72 lines).

### fetchUnpushedConversations(pushedIds) [lines 400-440]
Fetch conversations not yet pushed to NotebookLM.
**Size:** 41 lines
**Assessment:** ✅ Clean.

### chunkConversation(turns) [lines 445-488]
Chunk a conversation's turns into NotebookLM source-sized pieces.
**Size:** 44 lines
**Assessment:** ✅ Clean.

### fmt(d) [lines 462-464]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### enableSync() [lines 493-498]
Enable NotebookLM sync.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### disableSync() [lines 503-507]
Disable NotebookLM sync.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### isSyncEnabled() [lines 512-515]
Check if sync is enabled.
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getSyncStatus() [lines 520-536]
Get sync status for popup display.
**Size:** 17 lines
**Assessment:** ✅ Clean.

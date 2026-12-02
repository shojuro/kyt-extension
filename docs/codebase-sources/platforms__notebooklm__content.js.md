# platforms/notebooklm/content.js

**Lines:** 1148 | **Language:** JavaScript | **Subsystem:** notebooklm-capture
**Tags:** chrome-runtime, crypto, fetch-api, javascript, rls

## Purpose
KYT Memory Extension — NotebookLM Content Script (ISOLATED World) Purpose: 1. Inject page-context script (inject.js) for Q&A auto-capture 2. Relay captured messages to background.js via Queue Manager 3. Inject "Send to K.Y.T." panel for manual report/artifact sending Architecture: inject.js (MAIN wo

## Functions

### isCurrentGeneration() [lines 30-32]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### createPanel() [lines 110-300]
**Size:** 191 lines
**Assessment:** 🟡 Long (191 lines). Consider extracting sub-routines.

### getNotebookIdFromPath() [lines 302-305]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### loadArtifactModules() [lines 332-349]
**Size:** 18 lines
**Assessment:** ✅ Clean.

### fetchArtifactList(notebookId) [lines 358-379]
Fetch artifact list from NotebookLM API via batchexecute RPC.
**Size:** 22 lines
**Assessment:** ✅ Clean.

### fetchNotesList(notebookId) [lines 420-440]
Fetch notes and mind maps from NotebookLM API via batchexecute RPC.
**Size:** 21 lines
**Assessment:** ✅ Clean.

### extractTextFromArtifactData(data) [lines 494-531]
Extract human-readable text from artifact RPC result data.
**Size:** 38 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 506-514]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### parseRpcResponse(text, methodId) [lines 536-572]
Parse batchexecute chunked response to extract the wrb.fr data.
**Size:** 37 lines
**Assessment:** ✅ Clean.

### populateArtifactList(listContainer, preview, previewMeta, sendBtn, countEl) [lines 583-733]
Detect artifacts via API first, DOM fallback, and populate grouped dropdowns.
**Size:** 151 lines
**Assessment:** 🟡 Long (151 lines). Consider extracting sub-routines.

### escapeHtml(str) [lines 735-737]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### updateSendButton(sendBtn, countEl) [lines 739-743]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### showPreviewForSelection(preview, previewMeta) [lines 745-765]
**Size:** 21 lines
**Assessment:** ✅ Clean.

### selected([..._selectedIndices].map(i) [lines 752-758]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### textCount(selected.filter(a) [lines 753-758]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### metaCount(selected.filter(a) [lines 754-758]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### sendSelectedArtifacts(projectId, statusEl) [lines 772-895]
Send all selected artifacts to K.Y.T.
**Size:** 124 lines
**Assessment:** 🟡 Long (124 lines). Consider extracting sub-routines.

### sanitize(_contentExtractors?.sanitize || (t) [lines 853-859]
Sanitize content (strip injection patterns, control chars)
**Size:** 7 lines
**Assessment:** ✅ Clean.

### scrapeVisiblePage() [lines 909-925]
Scrape the main visible content area as a fallback.
**Size:** 17 lines
**Assessment:** ✅ Clean.

### loadProjects(selectEl) [lines 931-950]
═══════════════════════════════════════════════════════════════════════
**Size:** 20 lines
**Assessment:** ✅ Clean.

### init() [lines 956-973]
═══════════════════════════════════════════════════════════════════════
**Size:** 18 lines
**Assessment:** ✅ Clean.

### pathObserver(setInterval(() [lines 961-968]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### extractAuthTokens() [lines 998-1009]
Extract auth tokens from the page HTML + cookies.
**Size:** 12 lines
**Assessment:** ✅ Clean.

### generateSapisidHash(sapisid) [lines 1014-1020]
Generate SAPISIDHASH for Authorization header.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### computeSha1(input) [lines 1022-1028]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### executeRpcProxy(request) [lines 1033-1116]
Execute a batchexecute RPC call using the browser's full cookie jar.
**Size:** 84 lines
**Assessment:** 🟡 Moderate length (84 lines).

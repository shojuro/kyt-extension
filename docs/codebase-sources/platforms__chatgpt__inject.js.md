# platforms/chatgpt/inject.js

**Lines:** 1693 | **Language:** JavaScript | **Subsystem:** chatgpt-capture
**Tags:** anthropic, deduplication, dom-observer, embeddings, javascript, openai, rls, weak-references

## Purpose
KYT Memory Extension - ChatGPT Inject Script This script runs in the PAGE CONTEXT (not content script context) allowing it to wrap fetch at the same level as other page scripts. Platform: ChatGPT /

## Classes
### MessageDeduplicator [lines 78-177]
100 lines

## Functions

### logToBackground(message, data = null) [lines 23-27]
Helper to send logs to background
**Size:** 5 lines
**Assessment:** ✅ Clean.

### extractTextFromParts(parts) [lines 36-1320]
Extract clean text from ChatGPT message content parts.
**Size:** 1285 lines
**Assessment:** 🔴 Very long (1285 lines). Should be broken into smaller functions.
**Assessment:** 🟡 Deep nesting (indent 29). Consider early returns or extraction.
**Assessment:** 🟡 13 try/catch blocks. Consider consolidating error handling.

### constructor(options = {}) [lines 79-89]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### shouldCapture(content, captureMethod) [lines 91-119]
**Size:** 29 lines
**Assessment:** ✅ Clean.

### getConfidence(method) [lines 121-124]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### normalizeContent(content) [lines 126-128]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### hashContent(content) [lines 130-138]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 140-154]
**Size:** 15 lines
**Assessment:** ✅ Clean.

### getStats() [lines 156-164]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### resetStats() [lines 166-168]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### destroy() [lines 170-176]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 271-355]
**Size:** 85 lines
**Assessment:** 🟡 Moderate length (85 lines).
**Assessment:** 🟡 Deep nesting (indent 23). Consider early returns or extraction.

### isRecoverableContextError(errorMsg) [lines 412-419]
Check if a context error is recoverable (extension just reloaded, new content.js being injected)
**Size:** 8 lines
**Assessment:** ✅ Clean.

### getAndInjectContext(bodyString) [lines 489-565]
Request context from background and inject into message
**Size:** 77 lines
**Assessment:** 🟡 Moderate length (77 lines).

### timeout(setTimeout(() [lines 523-531]
30s MAIN world timeout — leaves 5s margin after 25s background timeout
**Size:** 9 lines
**Assessment:** ✅ Clean.

### relevantItem(data.find(item) [lines 896-904]
If it's an array, we'll process each item or just the first one if it matches our criteria
**Size:** 9 lines
**Assessment:** ✅ Clean.

### captureResponseStream(response, metadata) [lines 1035-1165]
PHASE 1.5: Capture streaming response (Assistant + User Voice)
**Size:** 131 lines
**Assessment:** 🟡 Long (131 lines). Consider extracting sub-routines.
**Assessment:** 🟡 Deep nesting (indent 22). Consider early returns or extraction.

### isNoiseElement(node) [lines 1236-1265]
Check if node should be ignored (noise filtering)
**Size:** 30 lines
**Assessment:** ✅ Clean.

### isMessageContainer(node) [lines 1268-1277]
Check if a node is within a message container
**Size:** 10 lines
**Assessment:** ✅ Clean.

### simpleHash(str) [lines 1288-1295]
Simple hash function for content deduplication
**Size:** 8 lines
**Assessment:** ✅ Clean.

### isDuplicate(content) [lines 1298-1315]
Check if content was recently captured
**Size:** 18 lines
**Assessment:** ✅ Clean.

### looksLikeCSS(text) [lines 1318-1320]
Detect CSS code
**Size:** 3 lines
**Assessment:** ✅ Clean.

### looksLikeCode(text) [lines 1330-1330]
Detect JavaScript code
**Size:** 1 lines
**Assessment:** ✅ Clean.

### looksLikeUI(text) [lines 1349-1363]
Detect UI navigation/buttons
**Size:** 15 lines
**Assessment:** ✅ Clean.

### extractTextFromNode(node) [lines 1366-1366]
DOM-agnostic text extraction with noise filtering
**Size:** 1 lines
**Assessment:** ✅ Clean.

### inferMessageRole(text, element) [lines 1450-1476]
Attempt to determine message role from context
**Size:** 27 lines
**Assessment:** ✅ Clean.

### domObserver(new MutationObserver((mutations) [lines 1479-1558]
Mutation observer for DOM-based capture
**Size:** 80 lines
**Assessment:** 🟡 Moderate length (80 lines).

### startDOMObserver() [lines 1562-1580]
Start observing with delay to avoid capturing initial page load/history
**Size:** 19 lines
**Assessment:** ✅ Clean.

### startObserving() [lines 1563-1572]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### processConversationTree(response) [lines 1636-1690]
Process full conversation tree from JSON response
**Size:** 55 lines
**Assessment:** 🟡 Moderate length (55 lines).

## Notes & TODOs
- **TODO** (line 1617): Track WebSocket message count separately

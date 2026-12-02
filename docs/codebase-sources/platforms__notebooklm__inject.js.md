# platforms/notebooklm/inject.js

**Lines:** 454 | **Language:** JavaScript | **Subsystem:** notebooklm-capture
**Tags:** chrome-runtime, deduplication, dom-observer, javascript, rls, weak-references, xhr

## Purpose
KYT Memory Extension — NotebookLM Inject Script (MAIN World) Capture model: SCREEN IS SHORT-TERM MEMORY, K.Y.T. IS LONG-TERM MEMORY. The user reads the response on screen for 20-30 seconds before typing their next question. That's our capture window — not 200ms, not 3s. We don't race to parse stream

## Classes
### MessageDeduplicator [lines 41-78]
38 lines

## Functions

### constructor() [lines 42-47]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### shouldCapture(content) [lines 49-61]
**Size:** 13 lines
**Assessment:** ✅ Clean.

### _hash(s) [lines 63-70]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### _cleanup() [lines 72-77]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### _debug() [lines 82-84]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### resolveUrl(url) [lines 90-92]
═══════════════════════════════════════════════════════════════════════
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isNLMDomain(url) [lines 94-96]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isStreamingEndpoint(url) [lines 98-100]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getNotebookIdFromUrl() [lines 102-105]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### bodyToString(body) [lines 107-114]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### extractQuestion(bodyStr) [lines 120-134]
Extract user question from streaming request body.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### scrapeResponseText(el) [lines 157-169]
Extract clean text from a response element.
**Size:** 13 lines
**Assessment:** ✅ Clean.

### scrapeAllUncaptured(conversationId) [lines 182-199]
PRIMARY CAPTURE: Scrape all uncaptured response elements from the DOM.
**Size:** 18 lines
**Assessment:** ✅ Clean.

### _findLastResponseElement() [lines 218-226]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### start(conversationId) [lines 228-247]
**Size:** 20 lines
**Assessment:** ✅ Clean.

### _onMutation(mutations) [lines 249-272]
**Size:** 24 lines
**Assessment:** ✅ Clean.

### _onStable() [lines 274-285]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### _flush() [lines 287-297]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### stop() [lines 299-306]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### dispatchCapture(content, role, captureMethod, conversationId) [lines 333-358]
═══════════════════════════════════════════════════════════════════════
**Size:** 26 lines
**Assessment:** ✅ Clean.

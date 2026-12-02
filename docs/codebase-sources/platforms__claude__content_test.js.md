# platforms/claude/content_test.js

**Lines:** 1126 | **Language:** JavaScript | **Subsystem:** claude-capture
**Tags:** anthropic, chrome-runtime, deduplication, fetch-api, javascript, rls, supabase, test

## Purpose
KYT Memory Extension - Claude Content Script (MAIN World) Runs in page context (world: MAIN) to intercept fetch calls and capture Claude message submissions. Architecture: MAIN world (this file) → CustomEvent → ISOLATED world (content_bridge.js) → chrome.runtime → background.js /

## Classes
### MessageDeduplicator [lines 25-261]
237 lines

## Functions

### constructor(options = {}) [lines 26-52]
**Size:** 27 lines
**Assessment:** ✅ Clean.

### shouldCapture(content, captureMethod, messageId = null) [lines 54-132]
**Size:** 79 lines
**Assessment:** 🟡 Moderate length (79 lines).

### getConfidence(method) [lines 134-137]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### normalizeContent(content) [lines 139-152]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### hashContent(content) [lines 154-167]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 169-214]
**Size:** 46 lines
**Assessment:** ✅ Clean.

### getStats() [lines 216-234]
**Size:** 19 lines
**Assessment:** ✅ Clean.

### recentErrors(this.errorLog.filter(e) [lines 218-233]
**Size:** 16 lines
**Assessment:** ✅ Clean.

### _recordError(error) [lines 236-248]
**Size:** 13 lines
**Assessment:** ✅ Clean.

### resetStats() [lines 250-252]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### destroy() [lines 254-260]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### simpleHash(str) [lines 286-294]
Simple hash function for message deduplication
**Size:** 9 lines
**Assessment:** ✅ Clean.

### isRecoverableContextError(errorMsg) [lines 299-306]
Check if a context error is recoverable (extension reloaded / SW cooling down)
**Size:** 8 lines
**Assessment:** ✅ Clean.

### getAndInjectContext(bodyString) [lines 354-435]
Request context from bridge and inject into message
**Size:** 82 lines
**Assessment:** 🟡 Moderate length (82 lines).

### promise(new Promise((resolve) [lines 382-422]
VALIDATION FIX: Create promise and track for deduplication
**Size:** 41 lines
**Assessment:** ✅ Clean.

### timeout(setTimeout(() [lines 384-393]
30s MAIN world timeout — leaves 5s margin after 25s background timeout
**Size:** 10 lines
**Assessment:** ✅ Clean.

### stripInjectionBlock(content) [lines 443-505]
Strip K.Y.T. Memory Injection Protocol blocks from content
**Size:** 63 lines
**Assessment:** 🟡 Moderate length (63 lines).
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### processClaudeConversation(response) [lines 511-616]
Process full conversation from JSON response (mobile sync capture)
**Size:** 106 lines
**Assessment:** 🟡 Long (106 lines). Consider extracting sub-routines.

### messages([...response.chat_messages].sort((a, b) [lines 520-522]
Sort by created_at timestamp
**Size:** 3 lines
**Assessment:** ✅ Clean.

### captureClaudeAssistantResponse(response, metadata) [lines 815-929]
PHASE 1.5: Capture streaming Claude assistant response
**Size:** 115 lines
**Assessment:** 🟡 Long (115 lines). Consider extracting sub-routines.

### discoverOrgId() [lines 966-1000]
Discover org_id from page data or API responses.
**Size:** 35 lines
**Assessment:** 🟡 4 try/catch blocks. Consider consolidating error handling.

### findConversationData(obj, depth) [lines 1005-1013]
Recursively search an object tree for a node with chat_messages array.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### attemptSSRCapture() [lines 1019-1101]
Attempt to capture conversation data from SSR-embedded sources.
**Size:** 83 lines
**Assessment:** 🟡 Moderate length (83 lines).
**Assessment:** 🟡 5 try/catch blocks. Consider consolidating error handling.

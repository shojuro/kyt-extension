# platforms/gemini/content_test.js

**Lines:** 1411 | **Language:** JavaScript | **Subsystem:** gemini-capture
**Tags:** anthropic, chrome-runtime, crypto, deduplication, javascript, openai, rls, test, xhr

## Purpose
KYT Memory Extension - Gemini Content Script (MAIN World) Runs in page context (world: MAIN) to intercept fetch calls and capture Google Gemini message submissions. Gemini uses Google's batchexecute RPC protocol — URL-encoded form data with nested JSON arrays — NOT clean REST JSON like ChatGPT/Claud

## Classes
### MessageDeduplicator [lines 24-133]
110 lines

## Functions

### constructor(options = {}) [lines 25-41]
**Size:** 17 lines
**Assessment:** ✅ Clean.

### shouldCapture(content, captureMethod, messageId = null) [lines 43-95]
**Size:** 53 lines
**Assessment:** 🟡 Moderate length (53 lines).

### _confidence(method) [lines 97-99]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### _hash(content) [lines 101-109]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 111-118]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### getStats() [lines 120-128]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### resetStats() [lines 130-132]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isSystemValue(str) [lines 177-180]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### findAllStrings(obj, maxDepth = 10) [lines 186-200]
Deep-search an array/object for all strings.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### walk(val, depth) [lines 188-197]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### parseFReq(fReq) [lines 220-331]
Handles TWO distinct formats:
**Size:** 112 lines
**Assessment:** 🟡 Long (112 lines). Consider extracting sub-routines.
**Assessment:** 🟡 4 try/catch blocks. Consider consolidating error handling.

### reEncodeFReq(originalBody, newMessage, parseResult) [lines 342-407]
Re-encode modified message back into f.req format.
**Size:** 66 lines
**Assessment:** 🟡 Moderate length (66 lines).

### replaceInPlace(obj, target, replacement) [lines 374-387]
Replace the user message string in the args (depth-first)
**Size:** 14 lines
**Assessment:** ✅ Clean.

### stripInjectionBlock(content) [lines 411-442]
=== INJECTION BLOCK STRIPPING ===
**Size:** 32 lines
**Assessment:** 🟡 Deep nesting (indent 26). Consider early returns or extraction.

### simpleHash(str) [lines 448-455]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### isRecoverableContextError(errorMsg) [lines 460-466]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### getAndInjectContext(bodyString) [lines 507-559]
Request context and inject into Gemini batchexecute body.
**Size:** 53 lines
**Assessment:** 🟡 Moderate length (53 lines).

### promise(new Promise((resolve) [lines 524-551]
**Size:** 28 lines
**Assessment:** ✅ Clean.

### timeout(setTimeout(() [lines 525-530]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### captureGeminiResponse(response, metadata) [lines 568-616]
=== RESPONSE CAPTURE (best-effort) ===
**Size:** 49 lines
**Assessment:** ✅ Clean.

### extractLongestString(responseText) [lines 623-644]
Depth-first extraction of the longest string from Gemini's response frames.
**Size:** 22 lines
**Assessment:** ✅ Clean.

### findLongestStringInArray(arr) [lines 646-659]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### bodyToString(body) [lines 668-689]
=== BODY COERCION ===
**Size:** 22 lines
**Assessment:** ✅ Clean.

### bodyToStringAsync(body) [lines 694-716]
Async body coercion for types that require awaiting (Blob, ReadableStream).
**Size:** 23 lines
**Assessment:** ✅ Clean.

### isGeminiHistoryLoad(urlString, bodyString) [lines 761-831]
**Size:** 71 lines
**Assessment:** 🟡 Moderate length (71 lines).
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.
**Assessment:** 🟡 4 try/catch blocks. Consider consolidating error handling.

### extractConversationMessages(responseText) [lines 854-861]
Frame: [["wrb.fr","hNvQHb","<double-encoded JSON conversation data>", ...]]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### contentStrs(allStrs.filter(s) [lines 943-949]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### extractConversationMessagesFallback(responseText) [lines 966-971]
Fallback message extraction: find all long strings heuristically.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### isSystemString(s) [lines 987-1006]
**Size:** 20 lines
**Assessment:** ✅ Clean.

### contentStrings(allStringsFound.filter(s) [lines 997-1004]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### captureConversationHistory(response, metadata) [lines 1017-1080]
Capture conversation history from a Gemini history-load response.
**Size:** 64 lines
**Assessment:** 🟡 Moderate length (64 lines).

### isGeminiMessageRequest(urlString, bodyString) [lines 1086-1108]
Check if a body string looks like a Gemini message-send RPC.
**Size:** 23 lines
**Assessment:** ✅ Clean.

### processGeminiRequest(urlString, bodyString) [lines 1115-1167]
Core message processing — shared between fetch and XHR interception.
**Size:** 53 lines
**Assessment:** 🟡 Moderate length (53 lines).

### isGoogleDomain(urlString) [lines 1181-1186]
**Size:** 6 lines
**Assessment:** ✅ Clean.

# platforms/gemini/inject.js

**Lines:** 1304 | **Language:** JavaScript | **Subsystem:** gemini-capture
**Tags:** chrome-runtime, chrome-storage, deduplication, javascript, rls, weak-references, xhr

## Purpose
KYT Memory Extension — Gemini Inject Script (MAIN World) Runs in page context to intercept XHR/fetch for: 1. StreamGenerate — live messages (user sends + assistant responses) 2. batchexecute history loads — mobile/past conversations opened on web Architecture: MAIN world (this file) → CustomEvent → 

## Classes
### MessageDeduplicator [lines 23-116]
94 lines

## Functions

### constructor() [lines 24-32]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### shouldCapture(content, captureMethod) [lines 34-83]
**Size:** 50 lines
**Assessment:** ✅ Clean.

### _addToMessages(hash, timestamp, confidence) [lines 85-91]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### _hash(content) [lines 93-101]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### _cleanup() [lines 103-111]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### getStats() [lines 113-115]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### _kytDebug() [lines 131-133]
Debug gate — MAIN world can't access chrome.storage, so use localStorage.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### sniffBatchExecuteParams(urlString, bodyString) [lines 177-260]
Extract bl and RPC IDs from a batchexecute request.
**Size:** 84 lines
**Assessment:** 🟡 Moderate length (84 lines).
**Assessment:** 🟡 4 try/catch blocks. Consider consolidating error handling.

### markConversationListRpc(rpcId) [lines 268-272]
Called when we get a batchexecute response that contains conversation list data.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### sniffAtTokenFromPage() [lines 279-304]
Try to extract the XSRF `at` token from the page's embedded data.
**Size:** 26 lines
**Assessment:** ✅ Clean.

### resolveUrl(url) [lines 320-326]
═══════════════════════════════════════════════════════════════════════
**Size:** 7 lines
**Assessment:** ✅ Clean.

### isGeminiDomain(url) [lines 328-335]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### isStreamGenerate(url) [lines 337-341]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### bodyToString(body) [lines 347-361]
═══════════════════════════════════════════════════════════════════════
**Size:** 15 lines
**Assessment:** ✅ Clean.

### bodyToStringAsync(body) [lines 363-380]
**Size:** 18 lines
**Assessment:** ✅ Clean.

### parseFReq(bodyStr) [lines 399-457]
═══════════════════════════════════════════════════════════════════════
**Size:** 59 lines
**Assessment:** 🟡 Moderate length (59 lines).
**Assessment:** 🟡 4 try/catch blocks. Consider consolidating error handling.

### parseLengthPrefixedFrames(text) [lines 469-501]
═══════════════════════════════════════════════════════════════════════
**Size:** 33 lines
**Assessment:** ✅ Clean.

### isNaturalLanguage(str) [lines 507-697]
Positive signal check: is this string natural language text?
**Size:** 191 lines
**Assessment:** 🟡 Long (191 lines). Consider extracting sub-routines.
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.
**Assessment:** 🟡 6 try/catch blocks. Consider consolidating error handling.

### totalUrlLength(urlMatches.reduce((sum, u) [lines 520-553]
**Size:** 34 lines
**Assessment:** ✅ Clean.

### identifiers(words.filter(w) [lines 525-553]
Reject strings where most "words" are camelCase/snake_case identifiers
**Size:** 29 lines
**Assessment:** ✅ Clean.

### isGeminiHistoryLoad(urlString, bodyString) [lines 555-594]
NOTE: Time-based and ID-based history-load guards were removed (2026-03-17).
**Size:** 40 lines
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### findAllStrings(obj, maxDepth = 10) [lines 599-613]
DFS to collect all strings from a nested structure.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### walk(val, depth) [lines 601-610]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### extractConversationMessages(responseText) [lines 619-627]
Extract conversation messages from a Gemini batchexecute history-load response.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### extractConversationMessagesFallback(frames, innerData) [lines 702-725]
Fallback: extract messages by finding all long natural-language strings.
**Size:** 24 lines
**Assessment:** ✅ Clean.

### contentStrs(allStrs.filter(s) [lines 707-714]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### scrapeResponseText(element) [lines 735-741]
═══════════════════════════════════════════════════════════════════════
**Size:** 7 lines
**Assessment:** ✅ Clean.

### scrapeAllUncaptured(conversationId, commit) [lines 756-773]
Scrape all uncaptured assistant response containers from the DOM.
**Size:** 18 lines
**Assessment:** ✅ Clean.

### setInterval(function () [lines 780-787]
Periodic sweep: captures any responses that weren't caught by next-turn trigger.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### captureConversationHistory(responseText, metadata) [lines 792-826]
Capture all messages from a history-load response and dispatch events.
**Size:** 35 lines
**Assessment:** ✅ Clean.

### stripInjectionBlock(content) [lines 832-864]
═══════════════════════════════════════════════════════════════════════
**Size:** 33 lines
**Assessment:** 🟡 Deep nesting (indent 23). Consider early returns or extraction.

### reEncodeFReq(bodyStr, contextPrefix, parseResult) [lines 870-896]
═══════════════════════════════════════════════════════════════════════
**Size:** 27 lines
**Assessment:** ✅ Clean.

### requestContext(userMessage) [lines 937-974]
**Size:** 38 lines
**Assessment:** ✅ Clean.

### timeoutId(setTimeout(() [lines 962-966]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### _loadPersistedHashes() [lines 998-1007]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### _isPersistedDuplicate(contentHash) [lines 1009-1012]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### _persistHash(contentHash) [lines 1014-1024]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### dispatchCapture(content, role, captureMethod, conversationId, optionalTimestamp) [lines 1030-1303]
═══════════════════════════════════════════════════════════════════════
**Size:** 274 lines
**Assessment:** 🔴 Very long (274 lines). Should be broken into smaller functions.
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.
**Assessment:** 🟡 7 try/catch blocks. Consider consolidating error handling.

## Notes & TODOs
- **NOTE** (line 488): Do NOT skip \n here — Google's length prefix INCLUDES
- **NOTE** (line 546): Time-based and ID-based history-load guards were removed (2026-03-17).
- **TODO** (line 549): Smart dedup that handles truncated vs complete pairs (prefix matching).

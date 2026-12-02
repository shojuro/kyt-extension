# src/history-import/gemini-fetcher.js

**Lines:** 1823 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** fetch-api, javascript, rate-limiting, xhr

## Purpose
@typedef {import('./types.js').Message} Message /

## Dependencies
- `./rate-limiter.js` (local): RateLimiter
- `./tab-fetch.js` (local): fetchFromTab

## Exports (Public API)
- **GeminiFetcher** (class) — line 21

## Classes
### GeminiFetcher [lines 21-1822]
1802 lines

## Functions

### constructor(rateLimiter) [lines 25-30]
@param {RateLimiter} rateLimiter
**Size:** 6 lines
**Assessment:** ✅ Clean.

### captureLiveParams() [lines 55-102]
@param {function(string, number): void} [onProgress]
**Size:** 48 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### triggerSidebarLoad(tabId) [lines 109-157]
Trigger a Gemini page navigation to force sidebar data to load,
**Size:** 49 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### fetchAllConversations(maxAgeDays, resumeFromId, onProgress, onBatch, onTotal) [lines 159-635]
**Size:** 477 lines
**Assessment:** 🔴 Very long (477 lines). Should be broken into smaller functions.
**Assessment:** 🟡 Deep nesting (indent 36). Consider early returns or extraction.

### findGroupHeading(el) [lines 319-389]
── Helper: find the time-group heading for a conversation element ──
**Size:** 71 lines
**Assessment:** 🟡 Moderate length (71 lines).
**Assessment:** 🟡 Deep nesting (indent 36). Consider early returns or extraction.

### validTs(turnTimestamps.filter(t) [lines 604-605]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### fetchConversationList() [lines 646-680]
Fetch the conversation list from Gemini.
**Size:** 35 lines
**Assessment:** ✅ Clean.

### scrapeConversationListFromDOM() [lines 689-795]
Fallback: Scrape conversation list from the Gemini page's sidebar DOM.
**Size:** 107 lines
**Assessment:** 🟡 Long (107 lines). Consider extracting sub-routines.
**Assessment:** 🟡 Deep nesting (indent 40). Consider early returns or extraction.

### add(id, title) [lines 720-724]
**Size:** 5 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### fetchConversationTimestamps(tabId) [lines 811-917]
Fetch exact per-turn timestamps for the currently open conversation.
**Size:** 107 lines
**Assessment:** 🟡 Long (107 lines). Consider extracting sub-routines.
**Assessment:** 🟡 Deep nesting (indent 32). Consider early returns or extraction.

### validTs(timestamps.filter(t) [lines 897-904]
**Size:** 8 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### extractTimestampsFromResponse(responseText) [lines 925-1011]
Parse a batchexecute response body and extract per-turn timestamps.
**Size:** 87 lines
**Assessment:** 🟡 Moderate length (87 lines).
**Assessment:** 🟡 Deep nesting (indent 32). Consider early returns or extraction.

### scanForTimestamps(d, path, depth) [lines 953-964]
**Size:** 12 lines
**Assessment:** 🟡 Deep nesting (indent 32). Consider early returns or extraction.

### describeShape(d, depth) [lines 977-983]
Log the structure shape to understand what we got
**Size:** 7 lines
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### findTurnsArray(data, depth) [lines 1021-1044]
Recursively find the turns array in parsed batchexecute conversation data.
**Size:** 24 lines
**Assessment:** ✅ Clean.

### extractMessagesFromTab(tabId, title, conversationId, approxTimestamp, turnTimestamps) [lines 1057-1355]
Extract messages from the currently visible conversation in a Gemini tab.
**Size:** 299 lines
**Assessment:** 🔴 Very long (299 lines). Should be broken into smaller functions.
**Assessment:** 🟡 Deep nesting (indent 40). Consider early returns or extraction.

### extractAriaTimestamp(el) [lines 1069-1138]
── Helper: extract timestamp from ARIA/title/tooltip attributes ──
**Size:** 70 lines
**Assessment:** 🟡 Moderate length (70 lines).
**Assessment:** 🟡 Deep nesting (indent 32). Consider early returns or extraction.

### customTags([...allTags].filter(t) [lines 1183-1189]
**Size:** 7 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### userByIdx(messages.filter(m) [lines 1242-1248]
**Size:** 7 lines
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### modelByIdx(messages.filter(m) [lines 1243-1248]
**Size:** 6 lines
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### hasAriaTimestamps(scraped.some(m) [lines 1304-1309]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### ariaCount(scraped.filter(m) [lines 1307-1308]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### buildBatchExecuteBody(rpcId, args) [lines 1433-1443]
Build a batchexecute request body.
**Size:** 11 lines
**Assessment:** ✅ Clean.

### getBatchExecuteParams(rpcId) [lines 1451-1455]
Get standard batchexecute URL parameters.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### parseConversationList(responseText) [lines 1468-1527]
Parse the conversation list from a batchexecute response.
**Size:** 60 lines
**Assessment:** 🟡 Moderate length (60 lines).
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### extractConversationsFromData(data, conversations) [lines 1536-1569]
Recursively extract conversation entries from parsed batchexecute data.
**Size:** 34 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### parseConversationDetail(responseText, conversationId, title) [lines 1579-1610]
Parse conversation detail from a batchexecute response.
**Size:** 32 lines
**Assessment:** ✅ Clean.

### extractMessagesFromData(data, conversationId, title, messages) [lines 1621-1639]
Extract messages from parsed conversation data.
**Size:** 19 lines
**Assessment:** ✅ Clean.

### extractMessagesFromTurns(turns, conversationId, title, messages) [lines 1649-1684]
Extract user and assistant messages from turn arrays.
**Size:** 36 lines
**Assessment:** ✅ Clean.

### extractTextFromTurnPart(part) [lines 1693-1722]
Extract text content from a turn part (user or assistant).
**Size:** 30 lines
**Assessment:** ✅ Clean.

### findFirstString(data, depth = 0) [lines 1730-1740]
Find the first substantial string in a nested structure.
**Size:** 11 lines
**Assessment:** ✅ Clean.

### extractTimestamp(turn) [lines 1747-1764]
Extract a timestamp from a turn array.
**Size:** 18 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### parseBatchExecuteFrames(text) [lines 1775-1821]
Parse Google's streaming batchexecute response format.
**Size:** 47 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

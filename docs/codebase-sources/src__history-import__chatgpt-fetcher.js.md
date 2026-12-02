# src/history-import/chatgpt-fetcher.js

**Lines:** 274 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** anthropic, auth-tokens, javascript, openai, rate-limiting

## Purpose
@typedef {import('./types.js').Message} Message /

## Dependencies
- `./rate-limiter.js` (local): RateLimiter
- `./error-handlers.js` (local): handleError
- `./tab-fetch.js` (local): fetchFromTab

## Exports (Public API)
- **ChatGPTFetcher** (class) — line 18

## Classes
### ChatGPTFetcher [lines 18-273]
256 lines

## Functions

### constructor(rateLimiter) [lines 22-26]
@param {RateLimiter} rateLimiter
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getAccessToken() [lines 32-60]
Get access token from ChatGPT session
**Size:** 29 lines
**Assessment:** ✅ Clean.

### fetchAllConversations(maxAgeDays, resumeFromId, onProgress, onBatch, onTotal) [lines 71-185]
Fetch all conversations
**Size:** 115 lines
**Assessment:** 🟡 Long (115 lines). Consider extracting sub-routines.
**Assessment:** 🟡 Deep nesting (indent 28). Consider early returns or extraction.

### fetchConversationDetail(conversationId, title) [lines 193-221]
Fetch conversation detail
**Size:** 29 lines
**Assessment:** ✅ Clean.

### parseConversation(data, title) [lines 229-272]
Parse conversation
**Size:** 44 lines
**Assessment:** ✅ Clean.

# src/conversation-poller.js

**Lines:** 435 | **Language:** JavaScript | **Subsystem:** core
**Tags:** anthropic, auth-tokens, chrome-storage, fetch-api, javascript, openai, rate-limiting

## Purpose
Background Conversation Poller Fetches new conversations from ChatGPT and Claude APIs in the background using chrome.cookies — no browser tab needed. Phone conversations appear in K.Y.T. within 15-20 minutes automatically. Gemini: deferred to v2 (requires captured RPC params from page context). IMPO

## Dependencies
- `./edge-sync.js` (local): syncViaEdgeFunction
- `./memory-mode.js` (local): getMemoryMode

## Exports (Public API)
- **handlePollAlarm** (function) — line 326
- **getPollerStatus** (function) — line 409
- **pollPlatformNow** (function) — line 429

## Functions

### loadState() [lines 21-24]
@returns {Promise<Object>} Platform poll states */
**Size:** 4 lines
**Assessment:** ✅ Clean.

### defaultPlatformState() [lines 26-37]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### savePlatformState(platform, updates) [lines 39-43]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### calculateBackoff(failures, baseMinutes = 5, maxMinutes = 480) [lines 47-49]
── Backoff ──────────────────────────────────────────────────
**Size:** 3 lines
**Assessment:** ✅ Clean.

### isInBackoff(platformState) [lines 51-54]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getChatGPTCookies() [lines 61-65]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getChatGPTAccessToken(cookieHeader) [lines 67-75]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### parseChatGPTConversation(data, title) [lines 82-82]
Parse ChatGPT conversation mapping into messages.
**Size:** 1 lines
**Assessment:** ✅ Clean.

### pollChatGPT(platformState) [lines 147-216]
**Size:** 70 lines
**Assessment:** 🟡 Moderate length (70 lines).

### getClaudeCookies() [lines 222-226]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getClaudeOrgId(cookieHeader) [lines 228-236]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### pollClaude(platformState) [lines 238-313]
**Size:** 76 lines
**Assessment:** 🟡 Moderate length (76 lines).

### handlePollAlarm(alarmName) [lines 326-403]
Handle a poll alarm. Called from background.js alarm handler.
**Size:** 78 lines
**Assessment:** 🟡 Moderate length (78 lines).

### getPollerStatus() [lines 409-423]
Get poller status for debugging.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### pollPlatformNow(platform) [lines 429-434]
Manually trigger a poll for testing.
**Size:** 6 lines
**Assessment:** ✅ Clean.

# src/nlm-rpc-proxy.js

**Lines:** 247 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-runtime, chrome-storage, fetch-api, javascript

## Purpose
NotebookLM RPC Proxy — routes API calls through a browser tab. The browser attaches ALL cookies (including SID, HSID, SIDCC that are invisible to the chrome.cookies API) to same-origin requests. This eliminates the need for manual SID injection. Flow: Cookie bridge POST /rpc → this module polls /rpc

## Exports (Public API)
- **startRpcProxy** (function) — line 199
- **stopRpcProxy** (function) — line 209
- **isRpcProxyRunning** (function) — line 220
- **handleRpcPollAlarm** (function) — line 228
- **getRpcProxyStatus** (function) — line 241

## Functions

### getBridgeToken() [lines 19-24]
Get bridge auth token from chrome.storage.local. */
**Size:** 6 lines
**Assessment:** ✅ Clean.

### bridgeHeaders() [lines 26-31]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### ensureNlmTab() [lines 43-90]
Find a usable NLM tab or create one.
**Size:** 48 lines
**Assessment:** ✅ Clean.

### listener(tabId, changeInfo) [lines 73-78]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### pingTab(tabId) [lines 96-108]
Ping a tab's content script to verify it's responsive.
**Size:** 13 lines
**Assessment:** ✅ Clean.

### timeout(setTimeout(() [lines 98-106]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### proxyRpcToTab(request) [lines 113-131]
Send an RPC request to the NLM tab's content script.
**Size:** 19 lines
**Assessment:** ✅ Clean.

### pollForRequests() [lines 136-189]
Poll the cookie bridge for pending RPC requests and proxy them.
**Size:** 54 lines
**Assessment:** 🟡 Moderate length (54 lines).

### schedulePoll() [lines 191-194]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### startRpcProxy() [lines 199-204]
Start the RPC proxy poller.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### stopRpcProxy() [lines 209-215]
Stop the RPC proxy poller.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### isRpcProxyRunning() [lines 220-222]
Check if the proxy is running.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### handleRpcPollAlarm() [lines 228-236]
Alarm watchdog handler — restarts polling if SW was terminated and restarted.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### getRpcProxyStatus() [lines 241-246]
Get proxy status for diagnostics.
**Size:** 6 lines
**Assessment:** ✅ Clean.

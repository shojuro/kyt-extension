# src/cookie-exporter.js

**Lines:** 215 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-runtime, chrome-storage, deduplication, fetch-api, javascript, rls

## Purpose
Cookie Exporter — bridges Chrome extension cookies to the MCP server. Two transport modes (tried in order): 1. HTTP bridge (localhost:19418) — works everywhere including WSL 2. Native messaging — works on same-OS setups chrome.cookies.getAll() gets HttpOnly cookies (document.cookie can't). This give

## Exports (Public API)
- **exportNotebookLMCookies** (function) — line 59
- **getCookieExportStatus** (function) — line 199
- **resetCookieExporter** (function) — line 211

## Functions

### getBridgeToken() [lines 20-25]
Get bridge auth token from chrome.storage.local. */
**Size:** 6 lines
**Assessment:** ✅ Clean.

### bridgeHeaders() [lines 27-32]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### exportNotebookLMCookies() [lines 59-144]
Export Google auth cookies to the MCP cookie bridge.
**Size:** 86 lines
**Assessment:** 🟡 Moderate length (86 lines).

### cookiePayload(authCookies.map(c) [lines 105-109]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### tryHttpBridge(cookies) [lines 149-175]
Try the HTTP bridge — attempts multiple URLs for cross-OS compatibility.
**Size:** 27 lines
**Assessment:** ✅ Clean.

### tryNativeMessaging(cookies) [lines 180-194]
Try native messaging (com.kyt.cookie_host).
**Size:** 15 lines
**Assessment:** ✅ Clean.

### getCookieExportStatus() [lines 199-206]
Get the status of the cookie exporter.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### resetCookieExporter() [lines 211-214]
Reset the failure counter and transport detection.
**Size:** 4 lines
**Assessment:** ✅ Clean.

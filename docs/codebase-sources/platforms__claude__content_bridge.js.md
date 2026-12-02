# platforms/claude/content_bridge.js

**Lines:** 360 | **Language:** JavaScript | **Subsystem:** claude-capture
**Tags:** anthropic, chrome-alarms, chrome-runtime, chrome-storage, crypto, javascript

## Purpose
KYT Memory Extension - Claude Bridge Script Runs in ISOLATED world (traditional content script) Listens for CustomEvents from MAIN world and forwards to background Architecture: MAIN world (content_test.js) → CustomEvent → ISOLATED world (this file) → chrome.runtime → background.js NOTE: This file M

## Functions

### markDisconnected(errorMsg) [lines 48-53]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### isSwCoolingDown() [lines 55-57]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### resetDisconnectState() [lines 59-65]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### isDisconnectionError(msg) [lines 67-74]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### captureMessage(messageData) [lines 80-142]
Capture a message using 3-tier fallback.
**Size:** 63 lines
**Assessment:** 🟡 Moderate length (63 lines).

### timeoutId(setTimeout(() [lines 268-283]
Slightly longer than background's 25s internal timeout
**Size:** 16 lines
**Assessment:** ✅ Clean.

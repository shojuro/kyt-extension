# platforms/gemini/content_bridge.js

**Lines:** 279 | **Language:** JavaScript | **Subsystem:** gemini-capture
**Tags:** chrome-runtime, chrome-storage, crypto, javascript

## Purpose
KYT Memory Extension - Gemini Bridge Script Runs in ISOLATED world (traditional content script) Listens for CustomEvents from MAIN world and forwards to background Architecture: MAIN world (content_test.js) → CustomEvent → ISOLATED world (this file) → chrome.runtime → background.js NOTE: This file M

## Functions

### markDisconnected(errorMsg) [lines 32-37]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### isSwCoolingDown() [lines 39-41]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### resetDisconnectState() [lines 43-49]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### isDisconnectionError(msg) [lines 51-58]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### captureMessage(messageData) [lines 63-118]
Capture a message using 3-tier fallback.
**Size:** 56 lines
**Assessment:** 🟡 Moderate length (56 lines).

### timeoutId(setTimeout(() [lines 194-202]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### onStorageChanged(changes, area) [lines 205-229]
Listen for the pipeline result in storage
**Size:** 25 lines
**Assessment:** ✅ Clean.

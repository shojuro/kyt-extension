# src/browser-compat.js

**Lines:** 103 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-alarms, chrome-runtime, chrome-storage, javascript

## Purpose
Browser API Compatibility Layer Firefox MV3 supports `chrome.*` namespace for most APIs (since Firefox 101+), but some APIs differ: - chrome.action → browser.action (Firefox 109+, same API) - chrome.identity.launchWebAuthFlow → NOT available in Firefox - chrome.scripting.executeScript world: "MAIN" 

## Exports (Public API)
- **isFirefox** (const) — line 31
- **executeScript** (function) — line 44
- **launchAuthFlow** (function) — line 63

## Functions

### executeScript(options) [lines 44-52]
Execute a content script in a tab.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### launchAuthFlow(options) [lines 63-102]
Launch OAuth flow.
**Size:** 40 lines
**Assessment:** ✅ Clean.

### onUpdated(updatedTabId, changeInfo) [lines 74-85]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### onRemoved(removedTabId) [lines 87-92]
**Size:** 6 lines
**Assessment:** ✅ Clean.

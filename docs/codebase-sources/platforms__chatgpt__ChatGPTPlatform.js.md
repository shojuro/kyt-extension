# platforms/chatgpt/ChatGPTPlatform.js

**Lines:** 116 | **Language:** JavaScript | **Subsystem:** chatgpt-capture
**Tags:** javascript, openai

## Purpose
KYT Memory Extension - ChatGPT Platform Implementation Platform-specific logic for capturing ChatGPT conversations. Handles ChatGPT's backend-api/conversation endpoint and message structure. /

## Dependencies
- `../base/Platform.js` (local): Platform

## Exports (Public API)
- **ChatGPTPlatform** (class) — line 10

## Classes
### ChatGPTPlatform extends Platform [lines 10-115]
106 lines

## Functions

### getName() [lines 11-13]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getUrlPatterns() [lines 15-20]
**Size:** 6 lines
**Assessment:** ✅ Clean.

### detectAPICall(url, options) [lines 26-39]
Detect ChatGPT API calls
**Size:** 14 lines
**Assessment:** ✅ Clean.

### extractMessage(bodyString) [lines 45-89]
Extract message from ChatGPT API request body
**Size:** 45 lines
**Assessment:** ✅ Clean.

### getManifestOverrides() [lines 94-103]
ChatGPT-specific manifest overrides
**Size:** 10 lines
**Assessment:** ✅ Clean.

### supportsContextInjection() [lines 108-110]
ChatGPT supports context injection via message prepending
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getContextInjectionStrategy() [lines 112-114]
**Size:** 3 lines
**Assessment:** ✅ Clean.

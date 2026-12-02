# platforms/base/Platform.js

**Lines:** 140 | **Language:** JavaScript | **Subsystem:** platform-base
**Tags:** anthropic, javascript, openai

## Purpose
KYT Memory Extension - Platform Base Class Abstract base class that all platform implementations must extend. Defines the interface for platform-specific message capture. @abstract /

## Exports (Public API)
- **Platform** (class) — line 9

## Classes
### Platform [lines 9-139]
131 lines

## Functions

### constructor() [lines 10-14]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getName() [lines 24-26]
===================================================================
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getUrlPatterns() [lines 33-35]
Get URL patterns this platform matches
**Size:** 3 lines
**Assessment:** ✅ Clean.

### detectAPICall(url, options) [lines 43-45]
Detect if a fetch call is an API call for this platform
**Size:** 3 lines
**Assessment:** ✅ Clean.

### extractMessage(requestBody) [lines 63-65]
Extract message data from API request body
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getInjectedScriptPath() [lines 75-77]
===================================================================
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getContentScriptPath() [lines 83-85]
Get the path to the content script for this platform
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getManifestOverrides() [lines 92-94]
Get manifest.json overrides for this platform
**Size:** 3 lines
**Assessment:** ✅ Clean.

### supportsContextInjection() [lines 100-102]
Whether this platform supports context injection (RAG)
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getContextInjectionStrategy() [lines 108-110]
Get the context injection strategy for this platform
**Size:** 3 lines
**Assessment:** ✅ Clean.

### validate() [lines 117-130]
Validate that the platform is properly configured
**Size:** 14 lines
**Assessment:** ✅ Clean.

### toString() [lines 136-138]
Get a human-readable description of this platform
**Size:** 3 lines
**Assessment:** ✅ Clean.

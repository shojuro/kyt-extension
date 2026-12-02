# platforms/claude/ClaudePlatform.js

**Lines:** 122 | **Language:** JavaScript | **Subsystem:** claude-capture
**Tags:** anthropic, javascript

## Purpose
KYT Memory Extension - Claude Platform Implementation Platform-specific logic for capturing Claude.ai conversations. Handles Claude's API endpoint and message structure. Note: Claude API structure determined from user reconnaissance /

## Dependencies
- `../base/Platform.js` (local): Platform

## Exports (Public API)
- **ClaudePlatform** (class) — line 12

## Classes
### ClaudePlatform extends Platform [lines 12-121]
110 lines

## Functions

### getName() [lines 13-15]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getUrlPatterns() [lines 17-21]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### detectAPICall(url, options) [lines 27-41]
Detect Claude API calls
**Size:** 15 lines
**Assessment:** ✅ Clean.

### extractMessage(bodyString) [lines 47-78]
Extract message from Claude API request body
**Size:** 32 lines
**Assessment:** ✅ Clean.

### extractConversationId(body) [lines 83-96]
Extract conversation ID from request body or URL
**Size:** 14 lines
**Assessment:** ✅ Clean.

### getManifestOverrides() [lines 101-109]
Claude-specific manifest overrides
**Size:** 9 lines
**Assessment:** ✅ Clean.

### supportsContextInjection() [lines 114-116]
Claude supports context injection
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getContextInjectionStrategy() [lines 118-120]
**Size:** 3 lines
**Assessment:** ✅ Clean.

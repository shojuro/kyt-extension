# platforms/base/PlatformRegistry.js

**Lines:** 176 | **Language:** JavaScript | **Subsystem:** platform-base
**Tags:** javascript

## Purpose
KYT Memory Extension - Platform Registry Central registry for all platform implementations. Handles platform detection, lookup, and management. /

## Dependencies
- `./Platform.js` (local): Platform

## Exports (Public API)
- **registry** (const) — line 172

## Classes
### PlatformRegistry [lines 13-169]
157 lines

## Functions

### constructor() [lines 14-17]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### register(platform) [lines 25-50]
Register a new platform
**Size:** 26 lines
**Assessment:** ✅ Clean.

### unregister(name) [lines 57-81]
Unregister a platform (for testing/hot reload)
**Size:** 25 lines
**Assessment:** ✅ Clean.

### detectPlatform(url) [lines 88-103]
Detect which platform matches the given URL
**Size:** 16 lines
**Assessment:** ✅ Clean.

### getPlatform(name) [lines 110-112]
Get platform by name
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getAllPlatforms() [lines 118-120]
Get all registered platforms
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getPlatformNames() [lines 126-128]
Get all platform names
**Size:** 3 lines
**Assessment:** ✅ Clean.

### has(name) [lines 135-137]
Check if a platform is registered
**Size:** 3 lines
**Assessment:** ✅ Clean.

### size() [lines 143-145]
Get the number of registered platforms
**Size:** 3 lines
**Assessment:** ✅ Clean.

### clear() [lines 150-154]
Clear all registered platforms (for testing)
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getStats() [lines 160-168]
Get registry statistics
**Size:** 9 lines
**Assessment:** ✅ Clean.

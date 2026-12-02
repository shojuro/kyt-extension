# src/profile-manager.js

**Lines:** 61 | **Language:** JavaScript | **Subsystem:** core
**Tags:** auth-tokens, chrome-storage, javascript, rls

## Purpose
Profile Manager Module Manages the active profile for memory isolation. MVP: profile_id = user_id (1:1 mapping). Future: Multiple profiles per user for context separation. IMPORTANT: Static imports only (MV3 service worker). /

## Exports (Public API)
- **getActiveProfileId** (function) — line 18
- **setActiveProfileId** (function) — line 46
- **clearActiveProfile** (function) — line 57

## Functions

### getActiveProfileId() [lines 18-40]
Get the active profile ID.
**Size:** 23 lines
**Assessment:** ✅ Clean.

### setActiveProfileId(profileId) [lines 46-52]
Set the active profile ID.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### clearActiveProfile() [lines 57-60]
Clear the active profile (e.g., on sign-out).
**Size:** 4 lines
**Assessment:** ✅ Clean.

# src/auth-config.js

**Lines:** 99 | **Language:** JavaScript | **Subsystem:** auth
**Tags:** auth-tokens, chrome-storage, javascript, supabase

## Purpose
Auth & API Configuration Module Extracted from background.js — caching, routing mode, config resolution. IMPORTANT (MV3): All imports must be static. No dynamic import(). /

## Dependencies
- `./auth/auth-service.js` (local): AUTH_SESSION_KEY, getSession
- `./supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY

## Exports (Public API)
- **getApiConfig** (function) — line 19
- **getRoutingMode** (function) — line 71
- **clearConfigCache** (function) — line 95

## Functions

### getApiConfig() [lines 19-64]
Get API config with caching to survive service worker sleep
**Size:** 46 lines
**Assessment:** ✅ Clean.

### getRoutingMode() [lines 71-90]
Determine routing mode: 'edge' (authenticated), 'legacy' (API keys), or 'unconfigured'.
**Size:** 20 lines
**Assessment:** ✅ Clean.

### clearConfigCache() [lines 95-98]
Clear config cache (called on service worker suspend)
**Size:** 4 lines
**Assessment:** ✅ Clean.

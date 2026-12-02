# src/auth/auth-service.js

**Lines:** 311 | **Language:** JavaScript | **Subsystem:** auth
**Tags:** auth-tokens, chrome-storage, javascript, supabase

## Purpose
Auth service for KYT Memory Extension. Uses Supabase Auth REST API directly (no @supabase/supabase-js) because the Supabase JS SDK relies on `window`/`document` which don't exist in MV3 service workers. Session is persisted in chrome.storage.local under the key `auth_session`. /

## Dependencies
- `../supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY
- `../utils/fetch.js` (local): fetchWithTimeout

## Exports (Public API)
- **signUp** (function) — line 69
- **signIn** (function) — line 101
- **signOut** (function) — line 126
- **getAuthStatus** (function) — line 134
- **getSession** (function) — line 157
- **refreshSession** (function) — line 191
- **refreshSessionWithLock** (function) — line 227
- **proactiveRefreshCheck** (function) — line 261
- **getAccessToken** (function) — line 292
- **isAuthenticated** (function) — line 303

## Functions

### authHeaders(bearerToken) [lines 27-36]
─── Helpers ─────────────────────────────────────────────────
**Size:** 10 lines
**Assessment:** ✅ Clean.

### storeSession(data) [lines 43-59]
Persist a session object returned by Supabase Auth into chrome.storage.
**Size:** 17 lines
**Assessment:** ✅ Clean.

### signUp(email, password) [lines 69-93]
─── Public API ──────────────────────────────────────────────
**Size:** 25 lines
**Assessment:** ✅ Clean.

### signIn(email, password) [lines 101-119]
Sign in with email + password.
**Size:** 19 lines
**Assessment:** ✅ Clean.

### signOut() [lines 126-128]
Sign out — clears the local session. Does NOT call Supabase /logout
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getAuthStatus() [lines 134-149]
Get auth status including expiry state.
**Size:** 16 lines
**Assessment:** ✅ Clean.

### getSession() [lines 157-184]
Load the current session from chrome.storage.
**Size:** 28 lines
**Assessment:** ✅ Clean.

### refreshSession(refreshToken) [lines 191-216]
Refresh the session using a refresh token.
**Size:** 26 lines
**Assessment:** ✅ Clean.

### refreshSessionWithLock(refreshToken) [lines 227-252]
Mutex-protected refresh — serializes concurrent refresh attempts.
**Size:** 26 lines
**Assessment:** ✅ Clean.

### proactiveRefreshCheck() [lines 261-285]
Proactive refresh check — call from any SW entry point (alarm, message, etc.)
**Size:** 25 lines
**Assessment:** ✅ Clean.

### getAccessToken() [lines 292-296]
Get a valid access token, refreshing if necessary.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### isAuthenticated() [lines 303-308]
Quick boolean check: is there a session with a non-expired token?
**Size:** 6 lines
**Assessment:** ✅ Clean.

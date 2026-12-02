# src/auth/google-oauth.js

**Lines:** 81 | **Language:** JavaScript | **Subsystem:** auth
**Tags:** auth-tokens, chrome-runtime, chrome-storage, javascript, rls, supabase

## Purpose
Google OAuth for Chrome extensions via chrome.identity.launchWebAuthFlow. Uses Supabase as the OAuth provider relay: 1. Opens Supabase /auth/v1/authorize?provider=google 2. Supabase handles the Google consent screen 3. Supabase redirects back to the extension's chromiumapp.org URL 4. We parse the fr

## Dependencies
- `../supabase-config.js` (local): SUPABASE_URL
- `./auth-service.js` (local): AUTH_SESSION_KEY

## Exports (Public API)
- **signInWithGoogle** (function) — line 22

## Functions

### signInWithGoogle() [lines 22-80]
Initiate Google OAuth sign-in via chrome.identity.launchWebAuthFlow.
**Size:** 59 lines
**Assessment:** 🟡 Moderate length (59 lines).

### callbackUrl(await new Promise((resolve, reject) [lines 31-44]
Opens the Supabase → Google consent flow in a browser popup
**Size:** 14 lines
**Assessment:** ✅ Clean.

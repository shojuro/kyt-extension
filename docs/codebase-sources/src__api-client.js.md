# src/api-client.js

**Lines:** 109 | **Language:** JavaScript | **Subsystem:** core
**Tags:** auth-tokens, chrome-storage, javascript, supabase

## Purpose
Thin HTTP client for calling Supabase Edge Functions with auth. Tries auth_session JWT first; falls back to legacy api_config.supabaseKey. Uses fetchWithTimeout from src/utils/fetch.js. /

## Dependencies
- `./supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY
- `./auth/auth-service.js` (local): getAccessToken, getSession, refreshSession
- `./utils/fetch.js` (local): fetchWithTimeout

## Exports (Public API)
- **callEdgeFunction** (function) — line 21

## Functions

### callEdgeFunction(functionName, body, options = {}) [lines 21-108]
Call a Supabase Edge Function.
**Size:** 88 lines
**Assessment:** 🟡 Moderate length (88 lines).

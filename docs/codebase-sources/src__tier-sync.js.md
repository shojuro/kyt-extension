# src/tier-sync.js

**Lines:** 124 | **Language:** JavaScript | **Subsystem:** sync
**Tags:** auth-tokens, chrome-storage, fetch-api, javascript, supabase

## Purpose
Tier Sync Module Syncs the user's subscription tier from Supabase (users.tier) to chrome.storage.local (user_tier). Two sync triggers: 1. Periodic alarm (every 5 min via 'syncTier' alarm) — catches upgrades, downgrades, cancellations 2. Post-checkout poll (every 10s for 2 min) — fast path after Stri

## Dependencies
- `./supabase-config.js` (local): SUPABASE_URL, SUPABASE_ANON_KEY
- `./auth/auth-service.js` (local): AUTH_SESSION_KEY

## Exports (Public API)
- **syncUserTier** (function) — line 24
- **startPostCheckoutPoll** (function) — line 90
- **stopPostCheckoutPoll** (function) — line 117

## Functions

### syncUserTier() [lines 24-78]
Fetch the user's current tier from Supabase and sync to chrome.storage.local.
**Size:** 55 lines
**Assessment:** 🟡 Moderate length (55 lines).

### startPostCheckoutPoll() [lines 90-112]
Start polling for tier changes after a checkout completes.
**Size:** 23 lines
**Assessment:** ✅ Clean.

### stopPostCheckoutPoll() [lines 117-123]
Stop the post-checkout polling loop.
**Size:** 7 lines
**Assessment:** ✅ Clean.

# src/auth/migration.js

**Lines:** 44 | **Language:** JavaScript | **Subsystem:** auth
**Tags:** auth-tokens, chrome-storage, javascript, migration

## Purpose
Legacy data migration: moves data from old anonymous userId to the authenticated user's ID via the claim_user_data edge function. /

## Dependencies
- `../api-client.js` (local): callEdgeFunction

## Exports (Public API)
- **checkAndMigrateLegacyData** (function) — line 14

## Functions

### checkAndMigrateLegacyData(authUserId) [lines 14-43]
Check if the user has legacy data under a different userId and migrate it.
**Size:** 30 lines
**Assessment:** ✅ Clean.

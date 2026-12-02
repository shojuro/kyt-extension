# supabase/functions/_shared/tier-check.ts

**Lines:** 71 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** rate-limiting, supabase, typescript

## Purpose
Tier check helper with in-memory caching. Looks up user tier from the `users` table and caches for 5 minutes. Used by rate-limited edge functions to apply tier-specific limits. /

## Dependencies
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient

## Exports (Public API)
- **TIER_LIMITS** (const) — line 10
- **RESURFACE_LIMITS** (const) — line 18
- **getUserTier** (function) — line 39
- **getTierLimits** (function) — line 68

## Functions

### getUserTier(userId: string) [lines 39-63]
Get the user's tier, with caching.
**Size:** 25 lines
**Assessment:** ✅ Clean.

### getTierLimits(tier: string) [lines 68-70]
Get rate limits for a tier.
**Size:** 3 lines
**Assessment:** ✅ Clean.

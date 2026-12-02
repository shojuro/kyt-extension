# supabase/functions/_shared/rate-limit.ts

**Lines:** 56 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** rate-limiting, supabase, typescript

## Purpose
Shared rate limiter for edge functions. In-memory sliding window per Deno isolate instance. Supabase free tier runs single instance — acceptable. At scale, move to Redis or table-based counting. /

## Dependencies
- `./headers.ts` (local): securityHeaders

## Exports (Public API)
- **checkRateLimit** (function) — line 22
- **rateLimitResponse** (function) — line 39

## Functions

### checkRateLimit(namespace: string, key: string, max: number) [lines 22-34]
Check if a request is within the rate limit.
**Size:** 13 lines
**Assessment:** ✅ Clean.

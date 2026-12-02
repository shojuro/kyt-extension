# supabase/functions/_shared/utils.ts

**Lines:** 176 | **Language:** TypeScript | **Subsystem:** supabase-shared
**Tags:** embeddings, rate-limiting, supabase, typescript

## Purpose
Lazy initialization helper

## Dependencies
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient, SupabaseClient

## Exports (Public API)
- **retryWrapper** (function) — line 31
- **CostMonitor** (class) — line 89
- **Logger** (class) — line 163

## Classes
### CostMonitor [lines 89-158]
70 lines

### Logger [lines 163-175]
13 lines

## Functions

### getSupabaseClient() [lines 7-20]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### dailyTotal(data?.reduce((sum, r) [lines 138-151]
**Size:** 14 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

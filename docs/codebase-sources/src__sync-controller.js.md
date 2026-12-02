# src/sync-controller.js

**Lines:** 96 | **Language:** JavaScript | **Subsystem:** sync
**Tags:** chrome-storage, deduplication, embeddings, javascript, supabase

## Purpose
Sync Controller Module Extracted from background.js — debounced sync scheduling and execution. IMPORTANT (MV3): All imports must be static. No dynamic import(). /

## Dependencies
- `./browser-sync.js` (local): syncToSupabase

## Exports (Public API)
- **scheduleDebouncedSync** (function) — line 22
- **executeDebouncedSync** (function) — line 57
- **cancelTimersAndFlush** (function) — line 92

## Functions

### scheduleDebouncedSync() [lines 22-51]
Schedule a debounced sync to Supabase.
**Size:** 30 lines
**Assessment:** ✅ Clean.

### executeDebouncedSync() [lines 57-86]
Execute the actual sync (called by debounce/max-wait timers).
**Size:** 30 lines
**Assessment:** ✅ Clean.

### cancelTimersAndFlush() [lines 92-95]
Cancel pending debounce/max-wait timers and flush immediately.
**Size:** 4 lines
**Assessment:** ✅ Clean.

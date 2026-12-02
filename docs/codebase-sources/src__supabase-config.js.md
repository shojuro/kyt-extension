# src/supabase-config.js

**Lines:** 16 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript, rls, supabase

## Purpose
Supabase public configuration constants. These values are intentionally hardcoded: - SUPABASE_URL is a public project endpoint (no secret) - SUPABASE_ANON_KEY is a public "anonymous" key scoped by RLS policies Both are safe to embed in client-side code.  All data access is gated by Row Level Securit

## Exports (Public API)
- **SUPABASE_URL** (const) — line 12
- **SUPABASE_ANON_KEY** (const) — line 14

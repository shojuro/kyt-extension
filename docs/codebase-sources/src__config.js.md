# src/config.js

**Lines:** 80 | **Language:** JavaScript | **Subsystem:** core
**Tags:** embeddings, javascript, openai, supabase

## Purpose
KYT Day 2: Configuration Module Centralizes environment configuration and API client initialization Validates required environment variables /

## Dependencies
- `@supabase/supabase-js` (external): createClient
- `openai` (external): OpenAI

## Exports (Public API)
- **config** (const) — line 26
- **supabase** (const) — line 51
- **openai** (const) — line 56
- **validateConfig** (function) — line 61

## Functions

### validateConfig() [lines 61-79]
Export validation function
**Size:** 19 lines
**Assessment:** ✅ Clean.

### missing(requiredEnvVars.filter(v) [lines 62-69]
**Size:** 8 lines
**Assessment:** ✅ Clean.

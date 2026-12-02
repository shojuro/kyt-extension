# supabase/functions/_shared/entity-extractor.test.js

**Lines:** 75 | **Language:** JavaScript | **Subsystem:** supabase-shared
**Tags:** javascript, supabase, test

## Purpose
Entity Extractor Test Suite (Node.js compatible) Purpose: Test entity extraction from conversation content Following strict TDD: These tests MUST FAIL before implementation exists NOTE: This is a verification test for the TypeScript module structure The actual entity-extractor.ts will be used by Sup

## Dependencies
- `vitest` (external): describe, it, expect
- `fs` (external): readFileSync, existsSync
- `path` (external): join, dirname
- `url` (external): fileURLToPath

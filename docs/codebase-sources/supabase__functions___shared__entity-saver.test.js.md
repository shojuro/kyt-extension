# supabase/functions/_shared/entity-saver.test.js

**Lines:** 382 | **Language:** JavaScript | **Subsystem:** supabase-shared
**Tags:** deduplication, javascript, supabase, test

## Purpose
Entity Saver Tests - TDD Approach Tests for saveEntitiesWithMentions function These tests MUST fail initially (function doesn't exist yet) /

## Dependencies
- `vitest` (external): describe, it, expect, beforeEach
- `fs` (external): readFileSync
- `path` (external): join, dirname
- `url` (external): fileURLToPath

## Functions

### createMockSupabase() [lines 16-72]
Mock Supabase client for testing
**Size:** 57 lines
**Assessment:** 🟡 Moderate length (57 lines).
**Assessment:** 🟡 Deep nesting (indent 22). Consider early returns or extraction.

### found(entities.find(e) [lines 29-34]
**Size:** 6 lines
**Assessment:** 🟡 Deep nesting (indent 22). Consider early returns or extraction.

### entity(entities.find(e) [lines 51-54]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### canonicalNames(savedEntities.map(e) [lines 328-330]
Verify canonical names are relationship-aware
**Size:** 3 lines
**Assessment:** ✅ Clean.

### canonicalNames(savedEntities.map(e) [lines 374-376]
Verify different canonical names
**Size:** 3 lines
**Assessment:** ✅ Clean.

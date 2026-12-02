# src/history-import/progress-tracker.js

**Lines:** 162 | **Language:** JavaScript | **Subsystem:** history-import
**Tags:** chrome-storage, crypto, fetch-api, javascript, rls, supabase

## Purpose
@typedef {import('./types.js').ImportProgress} ImportProgress @typedef {import('./types.js').Platform} Platform /

## Exports (Public API)
- **ProgressTracker** (class) — line 6

## Classes
### ProgressTracker [lines 6-161]
156 lines

## Functions

### constructor(supabaseUrl, supabaseKey, userId, platform) [lines 13-31]
@param {string} supabaseUrl
**Size:** 19 lines
**Assessment:** ✅ Clean.

### initialize() [lines 33-79]
**Size:** 47 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### update(updates) [lines 84-91]
@param {Partial<ImportProgress>} updates
**Size:** 8 lines
**Assessment:** ✅ Clean.

### syncToServer() [lines 93-129]
**Size:** 37 lines
**Assessment:** 🟡 Deep nesting (indent 24). Consider early returns or extraction.

### complete() [lines 131-135]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### fail(error) [lines 140-144]
@param {string} error
**Size:** 5 lines
**Assessment:** ✅ Clean.

### cleanup() [lines 146-152]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### getProgress() [lines 154-156]
**Size:** 3 lines
**Assessment:** ✅ Clean.

### getResumePoint() [lines 158-160]
**Size:** 3 lines
**Assessment:** ✅ Clean.

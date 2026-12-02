# mcp/src/lib/notebooklm-config.js

**Lines:** 165 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** javascript

## Purpose
NotebookLM ↔ K.Y.T. project mapping config. Persisted at ~/.kyt/notebooklm.json. Tracks: - notebook ↔ project mappings - last push timestamps - source IDs for incremental push /

## Dependencies
- `fs` (external): readFileSync, writeFileSync, existsSync, mkdirSync
- `path` (external): join
- `os` (external): homedir

## Exports (Public API)
- **getNotebookMapping** (function) — line 42
- **getNotebookForProject** (function) — line 53
- **saveNotebookMapping** (function) — line 67
- **getAllMappings** (function) — line 87
- **removeNotebookMapping** (function) — line 97
- **getLessonsNotebookId** (function) — line 108
- **setLessonsNotebookId** (function) — line 118
- **getYoutubeChannels** (function) — line 131
- **saveYoutubeChannel** (function) — line 142
- **deleteYoutubeChannel** (function) — line 158

## Functions

### ensureDir() [lines 17-21]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### readConfig() [lines 23-29]
**Size:** 7 lines
**Assessment:** ✅ Clean.

### writeConfig(config) [lines 31-34]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getNotebookMapping(notebookId) [lines 42-45]
Get the mapping for a notebook.
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getNotebookForProject(projectId) [lines 53-59]
Get the notebook ID mapped to a K.Y.T. project.
**Size:** 7 lines
**Assessment:** ✅ Clean.

### saveNotebookMapping(notebookId, data) [lines 67-80]
Save or update a notebook mapping.
**Size:** 14 lines
**Assessment:** ✅ Clean.

### getAllMappings() [lines 87-90]
Get all notebook mappings.
**Size:** 4 lines
**Assessment:** ✅ Clean.

### removeNotebookMapping(notebookId) [lines 97-101]
Remove a notebook mapping.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getLessonsNotebookId() [lines 108-111]
Get the lessons notebook ID (global, cross-project).
**Size:** 4 lines
**Assessment:** ✅ Clean.

### setLessonsNotebookId(notebookId) [lines 118-122]
Set the lessons notebook ID.
**Size:** 5 lines
**Assessment:** ✅ Clean.

### getYoutubeChannels() [lines 131-134]
── YouTube Channel Bookmarks ──────────────────────────────────────────
**Size:** 4 lines
**Assessment:** ✅ Clean.

### saveYoutubeChannel(channelId, channelName) [lines 142-150]
Save or update a YouTube channel bookmark.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### idx(config.youtubeChannels.findIndex(c) [lines 145-146]
**Size:** 2 lines
**Assessment:** ✅ Clean.

### deleteYoutubeChannel(channelId) [lines 158-164]
Delete a YouTube channel bookmark.
**Size:** 7 lines
**Assessment:** ✅ Clean.

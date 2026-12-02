# mcp/src/lib/session-parser.js

**Lines:** 187 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** anthropic, javascript

## Dependencies
- `fs` (external): readFileSync, readdirSync, existsSync, statSync
- `path` (external): join
- `os` (external): homedir

## Exports (Public API)
- **findProjectDir** (function) — line 7
- **getSessionIndex** (function) — line 18
- **parseSessionFile** (function) — line 35
- **findSessionFile** (function) — line 118
- **getMostRecentSession** (function) — line 133

## Functions

### findProjectDir() [lines 7-16]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### getSessionIndex(projectDir) [lines 18-33]
**Size:** 16 lines
**Assessment:** ✅ Clean.

### parseSessionFile(filePath) [lines 35-73]
**Size:** 39 lines
**Assessment:** ✅ Clean.

### extractWrittenContent(block) [lines 75-97]
**Size:** 23 lines
**Assessment:** ✅ Clean.

### extractTextContent(content) [lines 99-116]
**Size:** 18 lines
**Assessment:** ✅ Clean.

### findSessionFile(projectDir, sessionId) [lines 118-131]
**Size:** 14 lines
**Assessment:** ✅ Clean.

### indexEntry(index.find(e) [lines 121-124]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### getMostRecentSession(projectDir) [lines 133-157]
**Size:** 25 lines
**Assessment:** ✅ Clean.

### sorted([...index].sort((a, b) [lines 141-145]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### scanForNewestJsonl(projectDir) [lines 159-186]
**Size:** 28 lines
**Assessment:** ✅ Clean.

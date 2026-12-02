# platforms/notebooklm/content-extractors.js

**Lines:** 299 | **Language:** JavaScript | **Subsystem:** notebooklm-capture
**Tags:** javascript

## Purpose
NotebookLM Content Extractors — type-specific content extraction from DOM. Each extractor clones the element, strips UI chrome, and returns structured text. Text artifacts return full content. Binary artifacts return metadata only. Security: All extracted text is sanitized before return (injection p

## Exports (Public API)
- **extractContent** (function) — line 55

## Functions

### sanitize(text) [lines 19-27]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### stripChrome(clone) [lines 32-46]
Strip UI chrome from a cloned element.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### extractContent(type, element) [lines 55-69]
Extract content based on artifact type.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### extractSelectedText() [lines 71-81]
**Size:** 11 lines
**Assessment:** ✅ Clean.

### extractTextArtifact(element, label) [lines 83-100]
**Size:** 18 lines
**Assessment:** ✅ Clean.

### extractDataTable(element) [lines 102-127]
**Size:** 26 lines
**Assessment:** ✅ Clean.

### extractMindMap(element) [lines 129-151]
**Size:** 23 lines
**Assessment:** ✅ Clean.

### formatMindMapPreview(data) [lines 153-165]
**Size:** 13 lines
**Assessment:** ✅ Clean.

### extractInteractive(element, label) [lines 167-189]
**Size:** 23 lines
**Assessment:** ✅ Clean.

### formatQuizMarkdown(data, label) [lines 191-222]
**Size:** 32 lines
**Assessment:** ✅ Clean.

### extractBinaryMetadata(element, label) [lines 224-247]
**Size:** 24 lines
**Assessment:** ✅ Clean.

### extractInfographicMetadata(element) [lines 249-272]
**Size:** 24 lines
**Assessment:** ✅ Clean.

### extractFallback(element) [lines 274-277]
**Size:** 4 lines
**Assessment:** ✅ Clean.

### emptyResult(label) [lines 279-286]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### metadataResult(label, note) [lines 288-296]
**Size:** 9 lines
**Assessment:** ✅ Clean.

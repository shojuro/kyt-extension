# platforms/notebooklm/artifact-detector.js

**Lines:** 413 | **Language:** JavaScript | **Subsystem:** notebooklm-capture
**Tags:** javascript

## Purpose
NotebookLM Artifact Detector — scans the Studio panel DOM for artifacts. Detects: audio, video, report, quiz, flashcards, infographic, slide deck, data table, mind map. Returns structured metadata for each detected artifact. Selector strategy: aria-label > data attributes > element structure > class

## Exports (Public API)
- **detectArtifacts** (function) — line 176

## Functions

### detectArtifacts() [lines 176-255]
Detect all artifacts visible in the NotebookLM page.
**Size:** 80 lines
**Assessment:** 🟡 Moderate length (80 lines).

### findStudioPanel() [lines 260-268]
Find the Studio panel element.
**Size:** 9 lines
**Assessment:** ✅ Clean.

### findArtifactCards(panel) [lines 273-320]
Find artifact cards within the Studio panel.
**Size:** 48 lines
**Assessment:** ✅ Clean.

### detectCardType(el) [lines 325-365]
Detect the artifact type from a card element's attributes and text.
**Size:** 41 lines
**Assessment:** ✅ Clean.

### extractTitle(el, type) [lines 370-384]
Extract a human-readable title from an artifact element.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### extractArtifactId(el) [lines 389-410]
Extract artifact ID from element or its ancestors.
**Size:** 22 lines
**Assessment:** ✅ Clean.

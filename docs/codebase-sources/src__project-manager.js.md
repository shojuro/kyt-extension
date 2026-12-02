# src/project-manager.js

**Lines:** 81 | **Language:** JavaScript | **Subsystem:** core
**Tags:** chrome-storage, javascript

## Purpose
Project Manager Module Manages active project context for scoped memory capture and retrieval. Storage keys: kyt_active_project_id    — UUID or null (general mode) kyt_active_project_name  — display name for badge kyt_active_project_vault — boolean (vault privacy flag) IMPORTANT (MV3): All imports m

## Exports (Public API)
- **getActiveProject** (function) — line 17
- **setActiveProject** (function) — line 36
- **clearActiveProject** (function) — line 48

## Functions

### getActiveProject() [lines 17-28]
Project Manager Module
**Size:** 12 lines
**Assessment:** ✅ Clean.

### setActiveProject(id, name, isVault = false) [lines 36-43]
Set the active project.
**Size:** 8 lines
**Assessment:** ✅ Clean.

### clearActiveProject() [lines 48-55]
Clear the active project (return to general mode).
**Size:** 8 lines
**Assessment:** ✅ Clean.

### updateProjectBadge(name, isVault) [lines 64-80]
Update the extension badge to show active project.
**Size:** 17 lines
**Assessment:** ✅ Clean.

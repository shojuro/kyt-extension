# mcp/src/native-host/install.js

**Lines:** 143 | **Language:** JavaScript | **Subsystem:** core
**Tags:** javascript

## Dependencies
- `fs` (external): writeFileSync, existsSync, mkdirSync, readdirSync
- `path` (external): join, dirname, resolve
- `url` (external): fileURLToPath
- `os` (external): homedir, platform
- `child_process` (external): execSync

## Functions

### getNativeHostDirs() [lines 24-48]
--- Detect Chrome NativeMessagingHosts directory ---
**Size:** 25 lines
**Assessment:** ✅ Clean.

### detectExtensionId() [lines 51-76]
--- Auto-detect extension ID from Chrome profile ---
**Size:** 26 lines
**Assessment:** ✅ Clean.

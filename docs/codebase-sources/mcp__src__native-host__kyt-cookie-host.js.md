# mcp/src/native-host/kyt-cookie-host.js

**Lines:** 141 | **Language:** JavaScript | **Subsystem:** core
**Tags:** crypto, javascript

## Dependencies
- `fs` (external): readFileSync, writeFileSync, existsSync, mkdirSync
- `path` (external): join, dirname
- `url` (external): fileURLToPath
- `crypto` (external): randomBytes, scryptSync, createCipheriv
- `os` (external): homedir

## Functions

### encryptData(data, passphrase) [lines 31-40]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### loadPassphrase() [lines 43-68]
--- Load passphrase (auto-key priority) ---
**Size:** 26 lines
**Assessment:** ✅ Clean.

### readMessage() [lines 71-93]
--- Native messaging I/O ---
**Size:** 23 lines
**Assessment:** ✅ Clean.

### writeMessage(msg) [lines 95-102]
**Size:** 8 lines
**Assessment:** ✅ Clean.

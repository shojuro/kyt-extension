# mcp/src/native-host/kyt-cookie-server.js

**Lines:** 320 | **Language:** JavaScript | **Subsystem:** core
**Tags:** crypto, javascript

## Dependencies
- `http` (external): createServer
- `fs` (external): readFileSync, writeFileSync, existsSync, mkdirSync, statSync
- `path` (external): join, dirname
- `url` (external): fileURLToPath
- `crypto` (external): randomBytes, scryptSync, createCipheriv, createDecipheriv
- `os` (external): homedir

## Functions

### ensureBridgeToken() [lines 37-45]
--- Bridge auth token ---
**Size:** 9 lines
**Assessment:** ✅ Clean.

### requireAuth(req, res) [lines 49-58]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### decryptData(base64Data, passphrase) [lines 70-81]
**Size:** 12 lines
**Assessment:** ✅ Clean.

### encryptData(data, passphrase) [lines 83-92]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### loadPassphrase() [lines 95-106]
--- Load passphrase ---
**Size:** 12 lines
**Assessment:** ✅ Clean.

### corsHeaders() [lines 109-115]
--- CORS headers (extension runs on chrome-extension:// origin) ---
**Size:** 7 lines
**Assessment:** ✅ Clean.

### handleRequest(req, res) [lines 118-217]
--- Request handler ---
**Size:** 100 lines
**Assessment:** 🟡 Moderate length (100 lines).

### byName(new Map(existingCookies.map(c) [lines 194-198]
**Size:** 5 lines
**Assessment:** ✅ Clean.

### readBody(req) [lines 219-226]
**Size:** 8 lines
**Assessment:** ✅ Clean.

### handleRpcRequest(req, res) [lines 237-260]
POST /rpc — MCP server submits an RPC request.
**Size:** 24 lines
**Assessment:** ✅ Clean.

### result(await new Promise((resolve, reject) [lines 243-252]
**Size:** 10 lines
**Assessment:** ✅ Clean.

### timer(setTimeout(() [lines 246-249]
Streaming responses (askQuestion) can take 30-60s+ as Google generates the full answer.
**Size:** 4 lines
**Assessment:** ✅ Clean.

### handleRpcPending(req, res) [lines 265-279]
GET /rpc/pending — Extension polls for the next pending request.
**Size:** 15 lines
**Assessment:** ✅ Clean.

### handleRpcResponse(req, res, requestId) [lines 284-305]
POST /rpc/:id/response — Extension delivers the response for a pending request.
**Size:** 22 lines
**Assessment:** ✅ Clean.

### port(parseInt(process.argv.find(a) [lines 308-315]
--- Start server ---
**Size:** 8 lines
**Assessment:** ✅ Clean.

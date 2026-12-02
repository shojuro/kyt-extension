# mcp/src/lib/notebooklm-rpc.js

**Lines:** 340 | **Language:** JavaScript | **Subsystem:** mcp-lib
**Tags:** javascript, rate-limiting, rls

## Purpose
NotebookLM batchexecute wire format encoder/decoder. Ported from teng-lin/notebooklm-py (Python reverse-engineered CLI). Google's batchexecute format: triple-nested arrays, URL-encoded form body, chunked response with anti-XSSI prefix. /

## Exports (Public API)
- **RPC** (const) — line 10
- **BATCHEXECUTE_URL** (const) — line 61
- **STREAMING_URL** (const) — line 62
- **encodeRpcRequest** (function) — line 71
- **buildRequestBody** (function) — line 83
- **buildQueryString** (function) — line 95
- **decodeResponse** (function) — line 118
- **decodeStreamingResponse** (function) — line 221
- **extractConversationId** (function) — line 325

## Functions

### encodeRpcRequest(methodId, params) [lines 71-74]
Encode an RPC request into the batchexecute wire format.
**Size:** 4 lines
**Assessment:** ✅ Clean.

### buildRequestBody(encodedRpc, csrfToken) [lines 83-85]
Build the full URL-encoded form body for a batchexecute request.
**Size:** 3 lines
**Assessment:** ✅ Clean.

### buildQueryString(methodId, sessionId, sourcePath) [lines 95-106]
Build the query string for a batchexecute request.
**Size:** 12 lines
**Assessment:** ✅ Clean.

### decodeResponse(responseText, methodId) [lines 118-123]
Decode a batchexecute chunked response.
**Size:** 6 lines
**Assessment:** ✅ Clean.

### parseChunkedResponse(text) [lines 165-170]
Parse the chunked response format (byte-count + JSON alternating lines).
**Size:** 6 lines
**Assessment:** ✅ Clean.

### decodeStreamingResponse(responseText) [lines 221-225]
Decode a streaming response (used for ask/query).
**Size:** 5 lines
**Assessment:** ✅ Clean.

### extractAnswerText(parsed) [lines 271-294]
Extract answer text from a parsed streaming frame.
**Size:** 24 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 283-291]
**Size:** 9 lines
**Assessment:** ✅ Clean.

### extractCitations(parsed) [lines 300-320]
Extract citations from a parsed streaming frame.
**Size:** 21 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 302-317]
**Size:** 16 lines
**Assessment:** ✅ Clean.

### extractConversationId(parsed) [lines 325-339]
Extract conversation ID from a parsed frame (UUID format).
**Size:** 15 lines
**Assessment:** ✅ Clean.

### walk(obj, depth) [lines 327-337]
**Size:** 11 lines
**Assessment:** ✅ Clean.

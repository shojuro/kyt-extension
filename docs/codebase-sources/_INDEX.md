# K.Y.T. Codebase Index

**Generated:** 2026-04-05T21:58:10.844Z
**Files:** 194 | **Lines:** 54,421 | **Functions:** 1202

## Files by Subsystem

### auth
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/auth/auth-service.js | 311 | 12 | 10 | ✅ |
| src/auth-config.js | 99 | 3 | 3 | ✅ |
| src/auth/google-oauth.js | 81 | 2 | 1 | ⚠️ 1 |
| src/auth/migration.js | 44 | 1 | 1 | ✅ |

### chatgpt-capture
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| platforms/chatgpt/inject.js | 1693 | 30 | 0 | ⚠️ 6 |
| platforms/chatgpt/dom-observer.js | 904 | 29 | 0 | ⚠️ 2 |
| platforms/chatgpt/content.js | 442 | 2 | 0 | ✅ |
| platforms/chatgpt/deduplication.js | 325 | 11 | 0 | ⚠️ 1 |
| platforms/chatgpt/ChatGPTPlatform.js | 116 | 7 | 1 | ✅ |

### claude-capture
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| platforms/claude/content_test.js | 1126 | 23 | 0 | ⚠️ 7 |
| platforms/claude/inject.js | 417 | 11 | 0 | ⚠️ 1 |
| platforms/claude/content_bridge.js | 360 | 6 | 0 | ⚠️ 1 |
| platforms/claude/content.js | 135 | 1 | 0 | ✅ |
| platforms/claude/ClaudePlatform.js | 122 | 8 | 1 | ✅ |

### core
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| background.js | 1754 | 25 | 0 | ⚠️ 3 |
| src/message-handlers.js | 1537 | 14 | 3 | ⚠️ 3 |
| mcp/src/server.js | 663 | 0 | 0 | ✅ |
| src/intent-classifier.js | 493 | 10 | 9 | ⚠️ 1 |
| src/conversation-poller.js | 435 | 15 | 3 | ⚠️ 3 |
| src/mmr.js | 397 | 7 | 3 | ⚠️ 1 |
| src/query-transformer.js | 349 | 8 | 3 | ⚠️ 1 |
| src/hyde-preprocessor.js | 346 | 5 | 3 | ⚠️ 3 |
| mcp/src/native-host/kyt-cookie-server.js | 320 | 15 | 0 | ⚠️ 1 |
| src/conversation-chunker.js | 293 | 8 | 2 | ⚠️ 1 |
| src/assistant-quality-detector.js | 275 | 4 | 5 | ⚠️ 1 |
| src/query-expansion.js | 270 | 9 | 1 | ⚠️ 1 |
| src/keyword-boost.js | 254 | 8 | 4 | ⚠️ 1 |
| src/nlm-rpc-proxy.js | 247 | 14 | 5 | ⚠️ 1 |
| src/test-chunker.js | 230 | 0 | 0 | ✅ |
| src/test-hyde-preprocessor.js | 218 | 4 | 0 | ⚠️ 1 |
| src/cookie-exporter.js | 215 | 8 | 3 | ⚠️ 1 |
| src/test-query-transformer.js | 209 | 1 | 0 | ⚠️ 1 |
| src/confidence-filter.js | 193 | 8 | 4 | ⚠️ 1 |
| manifest.json | 166 | 0 | 0 | ✅ |
| src/recent-topic-cache.js | 154 | 4 | 3 | ✅ |
| mcp/src/native-host/install.js | 143 | 2 | 0 | ✅ |
| mcp/src/native-host/kyt-cookie-host.js | 141 | 4 | 0 | ✅ |
| src/content/upgrade-banner.js | 131 | 3 | 0 | ⚠️ 1 |
| src/api-client.js | 109 | 1 | 1 | ⚠️ 1 |
| src/browser-compat.js | 103 | 4 | 3 | ✅ |
| src/haiku-tiebreaker.js | 99 | 4 | 2 | ✅ |
| src/gravity-scorer.js | 88 | 2 | 2 | ✅ |
| src/project-manager.js | 81 | 4 | 3 | ✅ |
| src/config.js | 80 | 2 | 4 | ✅ |
| src/turn-limiter.js | 79 | 6 | 3 | ✅ |
| src/profile-manager.js | 61 | 3 | 3 | ✅ |
| src/memory-mode.js | 60 | 3 | 6 | ✅ |
| src/taxonomy-classifier.js | 59 | 1 | 1 | ✅ |
| src/supabase-config.js | 16 | 0 | 2 | ✅ |
| src/lib/jszip.js | 13 | 0 | 0 | ✅ |
| src/lib/jszip-wrapper.js | 3 | 0 | 0 | ✅ |

### edge-functions
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| supabase/functions/import_conversation_batch/index.ts | 1111 | 15 | 0 | ⚠️ 2 |
| supabase/functions/save_chat_turn_batch/index.ts | 515 | 11 | 0 | ✅ |
| supabase/functions/stripe-webhook/index.ts | 391 | 7 | 0 | ⚠️ 1 |
| supabase/functions/backfill_contextual/index.ts | 388 | 1 | 0 | ⚠️ 1 |
| supabase/functions/save_chat_turn/index.ts | 350 | 1 | 0 | ✅ |
| supabase/functions/backfill_entities/index.ts | 338 | 0 | 0 | ✅ |
| supabase/functions/llm_completion/index.ts | 264 | 0 | 0 | ✅ |
| supabase/functions/backfill_gravity/index.ts | 233 | 1 | 0 | ✅ |
| supabase/functions/backfill_emotions/index.ts | 210 | 0 | 0 | ✅ |
| supabase/functions/backfill_embeddings/index.ts | 190 | 0 | 0 | ✅ |
| supabase/functions/search_memories/index.ts | 185 | 0 | 0 | ✅ |
| supabase/functions/backfill_preferences/index.ts | 180 | 0 | 0 | ✅ |
| supabase/functions/claim_user_data/index.ts | 160 | 0 | 0 | ✅ |
| supabase/functions/create-checkout/index.ts | 154 | 0 | 0 | ✅ |
| supabase/functions/classify_intent/index.ts | 150 | 0 | 0 | ✅ |
| supabase/functions/backfill_token_counts/index.ts | 129 | 0 | 0 | ✅ |
| supabase/functions/billing-portal/index.ts | 103 | 0 | 0 | ✅ |
| supabase/functions/generate_embeddings/index.ts | 85 | 0 | 0 | ✅ |
| supabase/functions/update_import_progress/index.ts | 70 | 0 | 0 | ✅ |
| supabase/functions/save_chat_turn/index.test.js | 62 | 0 | 0 | ✅ |
| supabase/functions/create_test_entity.ts | 61 | 1 | 0 | ✅ |
| supabase/functions/create_test_user.ts | 29 | 1 | 0 | ✅ |

### embeddings
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/embedding-circuit-breaker.js | 150 | 7 | 10 | ⚠️ 2 |

### gemini-capture
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| platforms/gemini/content_test.js | 1411 | 34 | 0 | ⚠️ 8 |
| platforms/gemini/inject.js | 1304 | 38 | 0 | ⚠️ 6 |
| platforms/gemini/content.js | 310 | 4 | 0 | ⚠️ 1 |
| platforms/gemini/content_bridge.js | 279 | 7 | 0 | ⚠️ 1 |
| platforms/gemini/GeminiPlatform.js | 202 | 8 | 1 | ⚠️ 1 |

### history-import
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/history-import/gemini-fetcher.js | 1823 | 33 | 1 | ⚠️ 20 |
| src/history-import/zip-parser.js | 534 | 7 | 1 | ⚠️ 5 |
| src/history-import/index.js | 471 | 11 | 1 | ⚠️ 8 |
| src/history-import/chatgpt-fetcher.js | 274 | 5 | 1 | ⚠️ 1 |
| src/history-import/validation.js | 242 | 5 | 2 | ✅ |
| src/history-import/claude-fetcher.js | 219 | 6 | 1 | ⚠️ 1 |
| src/history-import/progress-tracker.js | 162 | 9 | 1 | ⚠️ 2 |
| src/history-import/error-handlers.js | 137 | 1 | 2 | ⚠️ 1 |
| src/history-import/tab-fetch.js | 101 | 2 | 1 | ⚠️ 1 |
| src/history-import/deduplication.js | 74 | 3 | 1 | ✅ |
| src/history-import/types.js | 65 | 0 | 1 | ✅ |
| src/history-import/rate-limiter.js | 57 | 3 | 1 | ✅ |

### mcp-hooks
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| mcp/src/hooks/prompt-inject.js | 376 | 14 | 0 | ⚠️ 1 |
| mcp/src/hooks/session-ingest.js | 302 | 10 | 0 | ⚠️ 1 |
| mcp/src/hooks/catch-up-ingest.js | 253 | 8 | 0 | ⚠️ 1 |

### mcp-lib
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| mcp/src/lib/notebooklm-client.js | 1652 | 56 | 31 | ⚠️ 10 |
| mcp/src/lib/notebooklm-auth.js | 499 | 16 | 9 | ⚠️ 1 |
| mcp/src/lib/notebooklm-rpc.js | 340 | 12 | 9 | ✅ |
| mcp/src/lib/intent-classifier.js | 316 | 9 | 8 | ⚠️ 1 |
| mcp/src/lib/notebook-discovery.js | 256 | 7 | 6 | ⚠️ 1 |
| mcp/src/lib/session-parser.js | 187 | 10 | 5 | ✅ |
| mcp/src/lib/notebooklm-config.js | 165 | 14 | 10 | ✅ |
| mcp/src/lib/notebooklm-constants.js | 127 | 0 | 19 | ✅ |
| mcp/src/lib/notebooklm-sanitizer.js | 113 | 3 | 3 | ✅ |
| mcp/src/lib/memorability-filter.js | 110 | 2 | 3 | ✅ |
| mcp/src/lib/supabase-client.js | 57 | 3 | 3 | ✅ |
| mcp/src/lib/config.js | 54 | 8 | 5 | ✅ |
| mcp/src/lib/platform-utils.js | 13 | 1 | 1 | ✅ |

### mcp-tools
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| mcp/src/tools/search-youtube.js | 269 | 4 | 1 | ✅ |
| mcp/src/tools/push-project-to-notebook.js | 266 | 4 | 1 | ✅ |
| mcp/src/tools/search-across-notebooks.js | 239 | 6 | 1 | ✅ |
| mcp/src/tools/download-artifact.js | 236 | 2 | 1 | ✅ |
| mcp/src/tools/ingest-session.js | 233 | 5 | 2 | ⚠️ 2 |
| mcp/src/tools/link-related-notebooks.js | 163 | 5 | 1 | ⚠️ 1 |
| mcp/src/tools/ask-notebook.js | 156 | 2 | 1 | ⚠️ 1 |
| mcp/src/tools/recommend-notebooks.js | 149 | 4 | 1 | ⚠️ 1 |
| mcp/src/tools/start-research.js | 135 | 1 | 1 | ✅ |
| mcp/src/tools/save-lesson.js | 128 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/generate-artifact.js | 124 | 1 | 1 | ✅ |
| mcp/src/tools/query-memory.js | 120 | 6 | 2 | ⚠️ 1 |
| mcp/src/tools/project-debrief.js | 110 | 3 | 2 | ⚠️ 1 |
| mcp/src/tools/query-costs.js | 102 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/set-active-project.js | 99 | 2 | 2 | ⚠️ 1 |
| mcp/src/tools/get-notebook-summary.js | 98 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/get-conversation-history.js | 97 | 2 | 1 | ⚠️ 1 |
| mcp/src/tools/generate-mind-map.js | 95 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/create-notebook.js | 88 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/youtube-channels.js | 87 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/assign-to-project.js | 84 | 3 | 2 | ⚠️ 1 |
| mcp/src/tools/add-source.js | 83 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/list-notebook-notes.js | 73 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/query-token-stats.js | 73 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/get-preferences.js | 72 | 3 | 2 | ✅ |
| mcp/src/tools/list-notebooks.js | 72 | 2 | 1 | ⚠️ 1 |
| mcp/src/tools/search-entities.js | 71 | 3 | 2 | ✅ |
| mcp/src/tools/get-artifact-content.js | 69 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/poll-research.js | 69 | 1 | 1 | ⚠️ 1 |
| mcp/src/tools/save-note.js | 68 | 1 | 2 | ⚠️ 1 |
| mcp/src/tools/list-sources.js | 60 | 1 | 1 | ✅ |
| mcp/src/tools/get-source.js | 59 | 1 | 1 | ✅ |
| mcp/src/tools/list-artifacts.js | 57 | 1 | 1 | ✅ |
| mcp/src/tools/rename-notebook.js | 53 | 1 | 1 | ✅ |
| mcp/src/tools/update-notebook-note.js | 53 | 1 | 1 | ✅ |
| mcp/src/tools/create-notebook-note.js | 50 | 1 | 1 | ✅ |
| mcp/src/tools/create-project.js | 49 | 1 | 2 | ✅ |
| mcp/src/tools/import-research.js | 49 | 1 | 1 | ✅ |
| mcp/src/tools/delete-notebook.js | 48 | 1 | 1 | ✅ |
| mcp/src/tools/delete-artifact.js | 45 | 1 | 1 | ✅ |
| mcp/src/tools/delete-notebook-note.js | 45 | 1 | 1 | ✅ |
| mcp/src/tools/delete-source.js | 45 | 1 | 1 | ✅ |
| mcp/src/tools/set-vault-pin.js | 45 | 1 | 2 | ✅ |
| mcp/src/tools/list-projects.js | 41 | 2 | 2 | ✅ |
| mcp/src/tools/set-memory-mode.js | 39 | 1 | 2 | ✅ |

### notebooklm-capture
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| platforms/notebooklm/content.js | 1148 | 26 | 0 | ⚠️ 4 |
| platforms/notebooklm/inject.js | 454 | 20 | 0 | ✅ |
| platforms/notebooklm/artifact-detector.js | 413 | 6 | 1 | ⚠️ 1 |
| platforms/notebooklm/content-extractors.js | 299 | 15 | 1 | ✅ |

### platform-base
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| platforms/base/PlatformRegistry.js | 176 | 11 | 1 | ✅ |
| platforms/base/Platform.js | 140 | 12 | 1 | ✅ |

### queue
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/content/queue-manager.js | 678 | 18 | 2 | ⚠️ 3 |
| src/background/queue-processor.js | 236 | 7 | 2 | ⚠️ 1 |
| src/storage/local-queue.js | 132 | 7 | 1 | ✅ |

### retrieval
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/context-retrieval.js | 902 | 16 | 9 | ⚠️ 1 |

### search
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/browser-search.js | 1588 | 26 | 4 | ⚠️ 7 |
| src/bm25-search.js | 231 | 13 | 5 | ⚠️ 1 |
| src/search.js | 226 | 6 | 4 | ✅ |
| src/edge-search.js | 123 | 2 | 1 | ⚠️ 1 |
| src/hyde-search-generator.js | 106 | 2 | 2 | ⚠️ 1 |

### storage
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/utils/storage-mutex.js | 37 | 3 | 2 | ✅ |

### supabase-shared
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| supabase/functions/_shared/get_relevant_memories.ts | 1790 | 26 | 2 | ⚠️ 4 |
| supabase/functions/_shared/entity-extractor.ts | 947 | 7 | 3 | ✅ |
| supabase/functions/_shared/quality-penalties.ts | 719 | 22 | 2 | ⚠️ 3 |
| supabase/functions/_shared/entity-saver.test.js | 382 | 5 | 0 | ⚠️ 2 |
| supabase/functions/_shared/memory-classifier.ts | 347 | 4 | 3 | ⚠️ 1 |
| supabase/functions/_shared/conversation-chunker.ts | 297 | 4 | 2 | ✅ |
| supabase/functions/_shared/anthropic-client.ts | 253 | 1 | 1 | ✅ |
| supabase/functions/_shared/mmr.ts | 201 | 5 | 3 | ⚠️ 2 |
| supabase/functions/_shared/huggingface-client.ts | 187 | 4 | 1 | ✅ |
| supabase/functions/_shared/hyde-generator.ts | 180 | 1 | 3 | ✅ |
| supabase/functions/_shared/utils.ts | 176 | 2 | 3 | ⚠️ 1 |
| supabase/functions/_shared/context-generator.ts | 174 | 2 | 2 | ✅ |
| supabase/functions/_shared/rrf.ts | 153 | 0 | 3 | ✅ |
| supabase/functions/_shared/entity-extractor.test.js | 75 | 0 | 0 | ✅ |
| supabase/functions/_shared/tier-check.ts | 71 | 2 | 4 | ✅ |
| supabase/functions/_shared/rate-limit.ts | 56 | 1 | 2 | ✅ |
| supabase/functions/_shared/headers.ts | 30 | 2 | 2 | ✅ |

### sync
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/browser-sync.js | 1227 | 40 | 5 | ⚠️ 4 |
| src/notebooklm-sync.js | 537 | 23 | 7 | ⚠️ 1 |
| src/sync.js | 200 | 9 | 3 | ⚠️ 1 |
| src/tier-sync.js | 124 | 3 | 3 | ⚠️ 1 |
| src/edge-sync.js | 104 | 2 | 1 | ⚠️ 1 |
| src/sync-controller.js | 96 | 3 | 3 | ✅ |

### utils
| File | Lines | Functions | Exports | Flags |
|------|-------|-----------|---------|-------|
| src/utils/crypto.js | 219 | 9 | 7 | ✅ |
| src/utils/normalize-platform.js | 40 | 1 | 1 | ✅ |
| src/utils/fetch.js | 29 | 2 | 1 | ✅ |

## Assessment Summary
92 files have functions flagged for review:
- **src/history-import/gemini-fetcher.js** — 20 function(s) flagged
- **mcp/src/lib/notebooklm-client.js** — 10 function(s) flagged
- **src/history-import/index.js** — 8 function(s) flagged
- **platforms/gemini/content_test.js** — 8 function(s) flagged
- **src/browser-search.js** — 7 function(s) flagged
- **platforms/claude/content_test.js** — 7 function(s) flagged
- **platforms/chatgpt/inject.js** — 6 function(s) flagged
- **platforms/gemini/inject.js** — 6 function(s) flagged
- **src/history-import/zip-parser.js** — 5 function(s) flagged
- **src/browser-sync.js** — 4 function(s) flagged
- **platforms/notebooklm/content.js** — 4 function(s) flagged
- **supabase/functions/_shared/get_relevant_memories.ts** — 4 function(s) flagged
- **background.js** — 3 function(s) flagged
- **src/content/queue-manager.js** — 3 function(s) flagged
- **src/conversation-poller.js** — 3 function(s) flagged
- **src/hyde-preprocessor.js** — 3 function(s) flagged
- **src/message-handlers.js** — 3 function(s) flagged
- **supabase/functions/_shared/quality-penalties.ts** — 3 function(s) flagged
- **src/embedding-circuit-breaker.js** — 2 function(s) flagged
- **src/history-import/progress-tracker.js** — 2 function(s) flagged
- **platforms/chatgpt/dom-observer.js** — 2 function(s) flagged
- **supabase/functions/_shared/entity-saver.test.js** — 2 function(s) flagged
- **supabase/functions/_shared/mmr.ts** — 2 function(s) flagged
- **supabase/functions/import_conversation_batch/index.ts** — 2 function(s) flagged
- **mcp/src/tools/ingest-session.js** — 2 function(s) flagged
- **src/api-client.js** — 1 function(s) flagged
- **src/assistant-quality-detector.js** — 1 function(s) flagged
- **src/auth/google-oauth.js** — 1 function(s) flagged
- **src/background/queue-processor.js** — 1 function(s) flagged
- **src/bm25-search.js** — 1 function(s) flagged
- **src/confidence-filter.js** — 1 function(s) flagged
- **src/content/upgrade-banner.js** — 1 function(s) flagged
- **src/context-retrieval.js** — 1 function(s) flagged
- **src/conversation-chunker.js** — 1 function(s) flagged
- **src/cookie-exporter.js** — 1 function(s) flagged
- **src/edge-search.js** — 1 function(s) flagged
- **src/edge-sync.js** — 1 function(s) flagged
- **src/history-import/chatgpt-fetcher.js** — 1 function(s) flagged
- **src/history-import/claude-fetcher.js** — 1 function(s) flagged
- **src/history-import/error-handlers.js** — 1 function(s) flagged
- **src/history-import/tab-fetch.js** — 1 function(s) flagged
- **src/hyde-search-generator.js** — 1 function(s) flagged
- **src/intent-classifier.js** — 1 function(s) flagged
- **src/keyword-boost.js** — 1 function(s) flagged
- **src/mmr.js** — 1 function(s) flagged
- **src/nlm-rpc-proxy.js** — 1 function(s) flagged
- **src/notebooklm-sync.js** — 1 function(s) flagged
- **src/query-expansion.js** — 1 function(s) flagged
- **src/query-transformer.js** — 1 function(s) flagged
- **src/sync.js** — 1 function(s) flagged
- **src/test-hyde-preprocessor.js** — 1 function(s) flagged
- **src/test-query-transformer.js** — 1 function(s) flagged
- **src/tier-sync.js** — 1 function(s) flagged
- **platforms/chatgpt/deduplication.js** — 1 function(s) flagged
- **platforms/claude/content_bridge.js** — 1 function(s) flagged
- **platforms/claude/inject.js** — 1 function(s) flagged
- **platforms/gemini/GeminiPlatform.js** — 1 function(s) flagged
- **platforms/gemini/content.js** — 1 function(s) flagged
- **platforms/gemini/content_bridge.js** — 1 function(s) flagged
- **platforms/notebooklm/artifact-detector.js** — 1 function(s) flagged
- **supabase/functions/_shared/memory-classifier.ts** — 1 function(s) flagged
- **supabase/functions/_shared/utils.ts** — 1 function(s) flagged
- **supabase/functions/backfill_contextual/index.ts** — 1 function(s) flagged
- **supabase/functions/stripe-webhook/index.ts** — 1 function(s) flagged
- **mcp/src/hooks/catch-up-ingest.js** — 1 function(s) flagged
- **mcp/src/hooks/prompt-inject.js** — 1 function(s) flagged
- **mcp/src/hooks/session-ingest.js** — 1 function(s) flagged
- **mcp/src/lib/intent-classifier.js** — 1 function(s) flagged
- **mcp/src/lib/notebook-discovery.js** — 1 function(s) flagged
- **mcp/src/lib/notebooklm-auth.js** — 1 function(s) flagged
- **mcp/src/native-host/kyt-cookie-server.js** — 1 function(s) flagged
- **mcp/src/tools/add-source.js** — 1 function(s) flagged
- **mcp/src/tools/ask-notebook.js** — 1 function(s) flagged
- **mcp/src/tools/assign-to-project.js** — 1 function(s) flagged
- **mcp/src/tools/create-notebook.js** — 1 function(s) flagged
- **mcp/src/tools/generate-mind-map.js** — 1 function(s) flagged
- **mcp/src/tools/get-artifact-content.js** — 1 function(s) flagged
- **mcp/src/tools/get-conversation-history.js** — 1 function(s) flagged
- **mcp/src/tools/get-notebook-summary.js** — 1 function(s) flagged
- **mcp/src/tools/link-related-notebooks.js** — 1 function(s) flagged
- **mcp/src/tools/list-notebook-notes.js** — 1 function(s) flagged
- **mcp/src/tools/list-notebooks.js** — 1 function(s) flagged
- **mcp/src/tools/poll-research.js** — 1 function(s) flagged
- **mcp/src/tools/project-debrief.js** — 1 function(s) flagged
- **mcp/src/tools/query-costs.js** — 1 function(s) flagged
- **mcp/src/tools/query-memory.js** — 1 function(s) flagged
- **mcp/src/tools/query-token-stats.js** — 1 function(s) flagged
- **mcp/src/tools/recommend-notebooks.js** — 1 function(s) flagged
- **mcp/src/tools/save-lesson.js** — 1 function(s) flagged
- **mcp/src/tools/save-note.js** — 1 function(s) flagged
- **mcp/src/tools/set-active-project.js** — 1 function(s) flagged
- **mcp/src/tools/youtube-channels.js** — 1 function(s) flagged

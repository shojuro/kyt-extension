# supabase/functions/backfill_contextual/index.ts

**Lines:** 388 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, embeddings, entry-point, fetch-api, openai, rate-limiting, supabase, typescript

## Purpose
Edge Function: backfill_contextual Generates LLM context summaries for existing chat_turns and re-embeds them. Implements Anthropic's Contextual Retrieval technique for conversations. For each chunk: 1. Fetches surrounding chunks from the same conversation (adjacent + opener) 2. Generates a context 

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/context-generator.ts` (local): generateChunkContext
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/headers.ts` (local): securityHeaders

## Functions

### processOneRow(row: any) [lines 233-323]
**Size:** 91 lines
**Assessment:** 🟡 Moderate length (91 lines).

# supabase/functions/backfill_embeddings/index.ts

**Lines:** 190 | **Language:** TypeScript | **Subsystem:** edge-functions
**Tags:** anthropic, embeddings, entry-point, rate-limiting, supabase, typescript

## Dependencies
- `https://deno.land/std@0.168.0/http/server.ts` (external): serve
- `https://esm.sh/@supabase/supabase-js@2` (external): createClient
- `../_shared/huggingface-client.ts` (local): HuggingFaceClient
- `../_shared/headers.ts` (local): securityHeaders

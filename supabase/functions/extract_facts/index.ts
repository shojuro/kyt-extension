/**
 * Edge Function: extract_facts
 *
 * Reads the user's own messages and writes down, as short facts, what they
 * state in them; each fact gets an embedding so search can find the message
 * through it. Handles the backlog and newly saved messages alike.
 * Prompt, parsing and rationale: ../_shared/memory-facts.ts (unit-tested).
 *
 * Paid work per message: one model call and one embedding call.
 *
 * Each message's outcome is recorded in chat_turns.metadata.facts
 * ({ v, len, n }), so a message is read once and again only when its content
 * or the rules change. When a provider is down the run stops without marking
 * anything, and the messages are picked up next time. A message that fails
 * three times is left alone.
 *
 * Body params: limit (messages per run, default 20, cap 60), user_id (service role only).
 */

import { stripInjectedContext } from "../_shared/injected-context.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { HuggingFaceClient } from "../_shared/huggingface-client.ts";
import { AnthropicClient } from "../_shared/anthropic-client.ts";
import { securityHeaders } from "../_shared/headers.ts";
import { resolveUserId } from "../_shared/auth-helpers.ts";
import { isRecallAttempt } from "../_shared/recall-attempts.ts";
import {
  buildFactPrompt,
  FACT_MAX_TOKENS,
  FACT_SYSTEM_PROMPT,
  FACT_TIMEOUT_MS,
  FACTS_VERSION,
  MIN_FACT_TURN_CHARS,
  parseFactsReply,
} from "../_shared/memory-facts.ts";
import { saidAtByTurn, withSaidAt } from "../_shared/said-at.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const hfApiKey = Deno.env.get("HUGGINGFACE_API_KEY")!;
const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const DEFAULT_LIMIT = 20;
const LIMIT_CAP = 60;
const PARALLEL = 4;
// Stop starting messages after this long, to finish inside the edge wall clock (150 s).
const RUN_BUDGET_MS = 90_000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  ...securityHeaders(),
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** A provider (model or embedding) could not be reached: nothing about the message is wrong. */
class ProviderUnavailable extends Error {}

interface PendingTurn {
  id: string;
  content: string;
  content_len: number;
  created_at: string;
}

async function mark(userId: string, turnId: string, info: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.rpc("mark_turn_facts", { p_user_id: userId, p_turn_id: turnId, p_info: info });
  if (error) throw new Error(`mark failed: ${error.message}`);
}

const isProviderDown = (message: string): boolean => /\b(429|500|502|503|504|529)\b|timed? ?out|abort|network|fetch failed/i.test(message);

/** Read one message, embed and store its facts. Returns the number of facts written. */
async function readOne(userId: string, turn: PendingTurn, hf: HuggingFaceClient, anthropic: AnthropicClient): Promise<number> {
  // Injected context saved with a message is not the user's text; a question
  // about an earlier conversation states nothing.
  const text = stripInjectedContext(turn.content);
  let facts: string[] = [];
  if (text.length >= MIN_FACT_TURN_CHARS && !isRecallAttempt({ content: text, speakers: ["user"] })) {
    let reply: unknown;
    try {
      reply = await anthropic.generateJsonCompletion(
        FACT_SYSTEM_PROMPT,
        buildFactPrompt(text, turn.created_at),
        { maxTokens: FACT_MAX_TOKENS, maxRetries: 1, timeoutMs: FACT_TIMEOUT_MS, operation: "extract_facts" },
      );
    } catch (e) {
      const message = (e as Error).message ?? String(e);
      if (isProviderDown(message)) throw new ProviderUnavailable(message);
      throw e;
    }
    facts = parseFactsReply(reply);
  }

  if (facts.length === 0) {
    await supabase.from("memory_facts").delete().eq("turn_id", turn.id);
    await mark(userId, turn.id, { v: FACTS_VERSION, len: turn.content_len, n: 0 });
    return 0;
  }

  let embeddings: number[][];
  try {
    embeddings = await hf.generateEmbeddingsBatch(facts);
  } catch (e) {
    throw new ProviderUnavailable((e as Error).message);
  }
  if (embeddings.length !== facts.length) {
    throw new ProviderUnavailable(`got ${embeddings.length} embeddings for ${facts.length} facts`);
  }

  // Replace whatever was there: the message may have been read before.
  const { error: deleteError } = await supabase.from("memory_facts").delete().eq("turn_id", turn.id);
  if (deleteError) throw new Error(`fact delete failed: ${deleteError.message}`);
  const { error: insertError } = await supabase.from("memory_facts").insert(
    facts.map((fact, i) => ({
      user_id: userId,
      turn_id: turn.id,
      fact_index: i,
      fact,
      said_at: turn.created_at,
      embedding: embeddings[i],
    })),
  );
  if (insertError) throw new Error(`fact insert failed: ${insertError.message}`);

  await mark(userId, turn.id, { v: FACTS_VERSION, len: turn.content_len, n: facts.length });
  return facts.length;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    let body: Record<string, unknown> = {};
    try {
      body = (await req.json()) ?? {};
    } catch {
      // no body: defaults
    }

    const { userId } = await resolveUserId(
      req.headers.get("Authorization"),
      supabase,
      typeof body.user_id === "string" ? body.user_id : null,
    );
    // Signed-in users process their own turns; the service role must name a
    // user. Anon callers are refused: every turn costs embedding calls.
    if (!userId) return json({ error: "Authentication required" }, 401);

    const limit = Math.min(typeof body.limit === "number" && body.limit > 0 ? Math.floor(body.limit) : DEFAULT_LIMIT, LIMIT_CAP);
    const startedAt = Date.now();
    if (!anthropicKey) return json({ success: false, error: "ANTHROPIC_API_KEY is not set" }, 500);
    const hf = new HuggingFaceClient(hfApiKey, { userId, edgeFunction: "extract_facts" });
    const anthropic = new AnthropicClient(anthropicKey, { userId, edgeFunction: "extract_facts" });

    const { data, error } = await supabase.rpc("turns_needing_facts", {
      p_user_id: userId,
      p_limit: limit,
      p_min_chars: MIN_FACT_TURN_CHARS,
      p_version: FACTS_VERSION,
    });
    if (error) throw new Error(`pending query failed: ${error.message}`);
    let pending = (data ?? []) as PendingTurn[];
    // Facts are dated by when the message was said, not when it was stored
    // (see _shared/said-at.ts). created_at is replaced before anything reads it.
    if (pending.length > 0) {
      const { data: times, error: timesError } = await supabase
        .from("chat_turns")
        .select("id, start_timestamp")
        .eq("user_id", userId)
        .in("id", pending.map((t) => t.id));
      if (timesError) throw new Error(`said-at query failed: ${timesError.message}`);
      pending = withSaidAt(pending, saidAtByTurn(times as any[]));
    }

    let processed = 0;
    let withFacts = 0;
    let withoutFacts = 0;
    let factsWritten = 0;
    let failed = 0;
    let stopped: string | null = null;
    const errors: string[] = [];

    for (let i = 0; i < pending.length && !stopped; i += PARALLEL) {
      if (Date.now() - startedAt > RUN_BUDGET_MS) {
        stopped = "time_budget";
        break;
      }
      const chunk = pending.slice(i, i + PARALLEL);
      const results = await Promise.allSettled(chunk.map((turn) => readOne(userId, turn, hf, anthropic)));
      for (let j = 0; j < results.length; j++) {
        const result = results[j];
        if (result.status === "fulfilled") {
          processed++;
          if (result.value > 0) {
            withFacts++;
            factsWritten += result.value;
          } else {
            withoutFacts++;
          }
          continue;
        }
        const reason = result.reason as Error;
        if (reason instanceof ProviderUnavailable) {
          // Not the turn's fault: leave it unmarked and stop the run.
          stopped = "provider_unavailable";
          errors.push(String(reason.message).slice(0, 160));
          continue;
        }
        failed++;
        errors.push(String(reason?.message ?? reason).slice(0, 160));
        // Count the failure on the turn so one bad turn cannot be retried forever.
        try {
          const { data: row } = await supabase.from("chat_turns").select("metadata").eq("id", chunk[j].id).single();
          const before = Number((row?.metadata as any)?.facts?.failed) || 0;
          await mark(userId, chunk[j].id, { v: 0, len: chunk[j].content_len, failed: before + 1 });
        } catch (markError) {
          stopped = "database_unavailable";
          errors.push(String((markError as Error).message).slice(0, 160));
        }
      }
    }

    const { data: remainingData, error: remainingError } = await supabase.rpc("count_turns_needing_facts", {
      p_user_id: userId,
      p_min_chars: MIN_FACT_TURN_CHARS,
      p_version: FACTS_VERSION,
    });
    const remaining = remainingError ? null : Number(remainingData) || 0;

    console.log(JSON.stringify({ fn: "extract_facts", processed, withFacts, withoutFacts, factsWritten, failed, remaining, stopped }));
    return json({
      success: true,
      processed,
      with_facts: withFacts,
      without_facts: withoutFacts,
      facts_written: factsWritten,
      failed,
      remaining,
      stopped,
      errors: errors.slice(0, 5),
    });
  } catch (error) {
    console.error("extract_facts failed:", (error as Error).message);
    return json({ success: false, error: (error as Error).message }, 500);
  }
});

/**
 * Messages found by the question's words in the facts written out of them.
 *
 * 2026-12-23, recall question "What was my goal when I wanted to revisit the
 * distillation process?". The user's message says "revisit the distilltion
 * process" (a typo), so the keyword search on messages finds one rare word in
 * it, not the two it needs; the message is 0.399 close to the question (2,600
 * closer) and its best fact 0.499 (78 closer, under the 0.5 floor). The fact
 * written out of it spells the words correctly: searched by the question's
 * words, the facts give one message, the right one.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as judge from '../../supabase/functions/_shared/section-judge.ts';
import {
    FACT_WORD_CANDIDATES, FACT_WORD_LANE, factTurnCandidates, factPassages,
} from '../../supabase/functions/_shared/memory-facts.ts';

const sql = readFileSync('supabase/migrations/20261224000000_keyword_fact_candidates.sql', 'utf8');
const src = readFileSync('supabase/functions/search_memories/index.ts', 'utf8');
const squash = (text) => text.replace(/\s+/g, ' ');
const flat = squash(sql);
const flatSrc = squash(src);

describe('the facts can be searched by word', () => {
    it('stores the words of each fact and indexes them', () => {
        expect(flat).toMatch(/alter table public\.memory_facts add column if not exists fact_tsvector tsvector generated always as \(to_tsvector\('english', fact\)\) stored;/);
        expect(flat).toMatch(/create index if not exists memory_facts_fact_tsvector_idx on public\.memory_facts using gin \(fact_tsvector\);/);
    });

    it('weighs rare words above common ones and wants two of them when the question has two', () => {
        expect(flat).toMatch(/continue when v_ids is null or cardinality\(v_ids\) > c_cap;/);
        expect(flat).toMatch(/ln\(1 \+ v_total \/ cardinality\(v_ids\)\)/);
        expect(flat).toMatch(/having count\(\*\) >= least\(2, v_rare\)/);
    });

    it('returns one row per message, the best fact of each', () => {
        expect(flat).toMatch(/select distinct on \(f\.turn_id\)/);
        expect(flat).toMatch(/order by f\.turn_id, s\.score desc/);
    });

    it('keeps out the messages every other search keeps out', () => {
        expect(flat).toMatch(/where t\.user_id = p_user_id and \(t\.deflection is null or t\.deflection < 0\.70\) and coalesce\(t\.exclude_from_search, false\) = false and coalesce\(t\.is_injection, false\) = false and public\.is_vault_excluded\(p_project_id, t\.project_id\) and t\.created_at < \(now\(\) at time zone 'utc'\) - make_interval\(secs => exclude_recent_seconds\)/);
        expect(flat).toMatch(/where f\.user_id = p_user_id and f\.fact_tsvector @@ v_tq/);
    });

    it('cannot run long and is for the server alone', () => {
        expect(flat).toMatch(/set statement_timeout = '4s'/);
        expect(flat).toMatch(/set plan_cache_mode = force_custom_plan/);
        const args = 'uuid, text[], int, uuid, int';
        expect(sql).toContain(`revoke all on function public.keyword_fact_candidates(${args}) from public, anon, authenticated;`);
        expect(sql).toContain(`grant execute on function public.keyword_fact_candidates(${args}) to service_role;`);
    });

    it('holds no personal data', () => {
        expect(sql).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    });
});

describe('the judge is shown a few of them', () => {
    it('has its own small number of passages, counted in the total', () => {
        expect(judge.JUDGE_FACT_WORD_PASSAGES).toBe(3);
        expect(FACT_WORD_CANDIDATES).toBeGreaterThanOrEqual(judge.JUDGE_FACT_WORD_PASSAGES);
        expect(judge.JUDGE_MAX_PASSAGES).toBe(judge.JUDGE_TURN_PASSAGES + judge.JUDGE_KEYWORD_PASSAGES + judge.JUDGE_FACT_PASSAGES
            + judge.JUDGE_FACT_WORD_PASSAGES + judge.JUDGE_TIME_PASSAGES + judge.JUDGE_SUBJECT_PASSAGES
            + judge.JUDGE_SUBJECT_LABEL_PASSAGES + judge.JUDGE_REPLY_PASSAGES + judge.JUDGE_SECTION_PASSAGES);
    });

    it('rows become whole-message passages, leaving out messages already shown', () => {
        const rows = [
            { id: 'f1', turn_id: 't1', fact: 'The user wants to revisit the distillation process.', similarity: 0, content: 'I want to revisit the distilltion process', speakers: ['user'], platform: 'claude', created_at: '2026-11-27T12:29:16Z' },
            { id: 'f2', turn_id: 't2', fact: 'The user says distillation is slow.', similarity: 0, content: 'distillation is slow', speakers: ['user'], platform: 'claude', created_at: '2026-11-28T00:00:00Z' },
            { id: 'f3', turn_id: 't3', fact: 'The user revisits the process.', similarity: 0, content: 'revisiting', speakers: ['user'], platform: 'claude', created_at: '2026-11-29T00:00:00Z' },
            { id: 'f4', turn_id: 't4', fact: 'The user revisits distillation again.', similarity: 0, content: 'again', speakers: ['user'], platform: 'claude', created_at: '2026-11-30T00:00:00Z' },
        ];
        const out = factPassages(factTurnCandidates(rows), ['t2'], judge.JUDGE_FACT_WORD_PASSAGES);
        expect(out.map((p) => p.id)).toEqual(['t1', 't3', 't4']);
        expect(out[0].content).toBe('I want to revisit the distilltion process');
        expect(FACT_WORD_LANE).toBe('factword');
    });
});

describe('the search uses it', () => {
    it('asks with the question\'s words, only for the judge, and goes on if it fails', () => {
        expect(flatSrc).toMatch(/admin\.rpc\("keyword_fact_candidates", \{ p_user_id: userId, p_terms: terms, p_limit: FACT_WORD_CANDIDATES, p_project_id: projectId \|\| null,? \}\)/);
        expect(flatSrc).toMatch(/if \(judgeTurns && anthropicKey && terms\.length > 0\) \{ const \{ data, error \} = await admin\.rpc\("keyword_fact_candidates"/);
        expect(flatSrc).toContain('"Fact word search failed (search continues)"');
    });

    it('shows them after the facts found by meaning, under their own label', () => {
        expect(flatSrc).toMatch(/factPassages\(factWordTurns, \[\.\.\.timePassages, \.\.\.meaningPassages, \.\.\.wordPassages, \.\.\.statedPassages\]\.map\(\(p\) => p\.id\), JUDGE_FACT_WORD_PASSAGES\)\.map\(\(p\) => \(\{ \.\.\.p, lane: FACT_WORD_LANE \}/);
        expect(flatSrc).toMatch(/\[\.\.\.timePassages, \.\.\.meaningPassages, \.\.\.wordPassages, \.\.\.statedPassages, \.\.\.statedWordPassages, \.\.\.answerPassages, \.\.\.sectionCandidates\.slice\(0, JUDGE_SECTION_PASSAGES\)\]/);
        expect(flatSrc).toMatch(/lane === FACT_WORD_LANE \? "factword"/);
    });

    it('dates them by when they were said and returns the ones the judge keeps', () => {
        expect(flatSrc).toMatch(/factWordTurns = withSaidAt\(factWordTurns as any\[\], saidAt\) as TurnCandidate\[\];/);
        expect(flatSrc).toMatch(/judgedTurnResults\(kept, \[\.\.\.timeTurns, \.\.\.usableTurns, \.\.\.keywordTurns, \.\.\.factTurns, \.\.\.factWordTurns, \.\.\.replyTurns\]\)/);
    });
});

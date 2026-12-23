/**
 * The keyword search can return the user's own messages that are flagged as
 * questions, when the judge will read them.
 *
 * 2026-12-23, recall question "Which narrative did I ask you to continue with
 * when we were talking about CIPS?": the user's message that names CIPS and
 * the narrative is flagged is_question, so the keyword search left it out,
 * although "cips" is in four messages only and this one ranks first by the
 * search's own order. Nothing else found it (similarity 0.542, 134 messages
 * closer). The whole-message search stopped leaving questions out for the
 * judge on 2026-12-10 (p_include_questions); this is the same for keywords.
 * Attempts to recall ("what did I say about X?") are still dropped in code.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const sql = readFileSync('supabase/migrations/20261223030000_keyword_candidates_include_questions.sql', 'utf8');
const src = readFileSync('supabase/functions/search_memories/index.ts', 'utf8');
const squash = (text) => text.replace(/\s+/g, ' ');
const flat = squash(sql);

describe('the keyword search and stored questions', () => {
    it('takes p_include_questions, off unless asked', () => {
        expect(flat).toMatch(/p_profile_id uuid default null, p_include_questions boolean default false \)/);
    });

    it('leaves questions out only when not asked for them', () => {
        expect(flat).toMatch(/and \(p_include_questions or ct\.is_question is not true\)/);
        expect(flat).not.toMatch(/and ct\.is_question is not true/);
    });

    it('keeps every other gate', () => {
        expect(flat).toMatch(/where ct\.user_id = p_user_id and ct\.embedding is not null and \(p_include_questions or ct\.is_question is not true\) and \(ct\.deflection is null or ct\.deflection < 0\.70\) and ct\.exclude_from_search is not true and ct\.is_injection is not true and ct\.created_at::timestamptz < now\(\) - interval '120 seconds' and \(p_profile_id is null or ct\.profile_id = p_profile_id\) and \(p_project_id is null or ct\.project_id = p_project_id\) and public\.is_vault_excluded\(p_project_id, ct\.project_id\)/);
    });

    it('keeps the settings that stop the slow plan and the long wait', () => {
        expect(flat).toMatch(/set statement_timeout = '4s'/);
        expect(flat).toMatch(/set plan_cache_mode = force_custom_plan/);
        expect(flat).toMatch(/having count\(\*\) >= least\(2, v_rare\)/);
    });

    it('replaces the earlier function and stays for the server alone', () => {
        const old = 'uuid, text[], int, uuid, uuid';
        expect(sql).toContain(`drop function if exists public.keyword_turn_candidates(${old});`);
        expect(sql).toContain(`revoke all on function public.keyword_turn_candidates(${old}, boolean) from public, anon, authenticated;`);
        expect(sql).toContain(`grant execute on function public.keyword_turn_candidates(${old}, boolean) to service_role;`);
    });

    it('the search asks for them: the keyword lane runs for the judge alone', () => {
        expect(squash(src)).toMatch(/admin\.rpc\("keyword_turn_candidates", \{[^}]*p_include_questions: true,? \}\)/);
    });

    it('holds no personal data', () => {
        expect(sql).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    });
});

describe('rows asked of the keyword search', () => {
    // Recall attempts are dropped in code after the search returns, so they
    // must not use up the rows: with 10 rows, two such messages pushed the
    // answer of "harvard-article" out. 20 is the most the function returns.
    it('asks for the most the function returns, and still shows six', async () => {
        const lane = await import('../../supabase/functions/_shared/keyword-lane.ts');
        const judge = await import('../../supabase/functions/_shared/section-judge.ts');
        expect(lane.KEYWORD_TURN_CANDIDATES).toBe(20);
        expect(judge.JUDGE_KEYWORD_PASSAGES).toBe(6);
        expect(squash(sql)).toMatch(/limit least\(greatest\(p_limit, 1\), 20\)/);
    });
});

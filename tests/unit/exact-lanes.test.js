/**
 * The section, fact and time searches compare every stored item, not the
 * approximate vector index.
 *
 * Measured 2026-12-23 over the 153 recall questions, the index against an
 * exact comparison, with the same gates:
 *   - facts (match_memory_facts, index at its default ef_search of 40): 22
 *     questions lost at least one of their eight closest facts, 12 of them
 *     the closest fact of all;
 *   - sections (match_turn_sections, ef_search 200): 4 questions lost one of
 *     their eight closest sections;
 *   - time pool (nearest_memory_facts, ef_search 200, 100 facts): 21 of the
 *     first 77 questions lost one or two of the 100.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const sql = readFileSync('supabase/migrations/20261223020000_exact_section_and_fact_search.sql', 'utf8');
const src = readFileSync('supabase/functions/search_memories/index.ts', 'utf8');
const squash = (text) => text.replace(/\s+/g, ' ');
const flat = squash(sql);

/** The text of one function, from its "create" to its closing "$$;". */
const body = (name) => {
    const m = flat.match(new RegExp(`create (?:or replace )?function public\\.${name}\\(.*?\\$\\$;`, 'i'));
    expect(m, `${name} is defined`).not.toBeNull();
    return m[0];
};

const TURN_GATES = /\(t\.deflection is null or t\.deflection < 0\.70\) and coalesce\(t\.exclude_from_search, false\) = false and coalesce\(t\.is_injection, false\) = false and public\.is_vault_excluded\(p_project_id, t\.project_id\)/g;

describe('the fact search compares every fact', () => {
    const fn = body('match_memory_facts');

    it('orders by the computed distance, which the index cannot serve', () => {
        expect(fn).toMatch(/order by \(f\.embedding <=> query_embedding\) \+ 0 limit least\(greatest\(match_count, 1\), 50\) \* 4/);
        expect(fn).not.toMatch(/order by f\.embedding <=> query_embedding/);
    });

    it('keeps the same facts out as before', () => {
        expect(fn).toMatch(/where f\.user_id = p_user_id and f\.embedding is not null/);
        expect(fn).toMatch(/n\.similarity >= match_threshold/);
        expect(fn.match(TURN_GATES)).toHaveLength(1);
    });

    it('keeps its name and arguments, so the caller and its grants stay', () => {
        expect(fn).toMatch(/create or replace function public\.match_memory_facts\( p_user_id uuid, query_embedding extensions\.vector, match_threshold double precision default 0\.5, match_count integer default 8, p_project_id uuid default null, exclude_recent_seconds integer default 120 \)/);
    });
});

describe('the time pool compares every fact', () => {
    const fn = body('nearest_memory_facts');

    it('orders by the computed distance and no longer sets the index width', () => {
        expect(fn).toMatch(/order by \(f\.embedding <=> query_embedding\) \+ 0 limit least\(greatest\(p_pool, 1\), 200\)/);
        expect(fn).not.toMatch(/order by f\.embedding <=> query_embedding/);
        expect(fn).not.toMatch(/ef_search/);
    });

    it('keeps the same facts out as before', () => {
        expect(fn).toMatch(/n\.similarity >= match_threshold/);
        expect(fn.match(TURN_GATES)).toHaveLength(1);
    });
});

describe('the section search compares every section when the judge will read them', () => {
    const fn = body('match_turn_sections');

    it('has an exact branch and an index branch, one of which runs', () => {
        expect(fn).toMatch(/p_exact boolean default false/);
        expect(fn).toMatch(/where not p_exact and s\.user_id = p_user_id and s\.embedding is not null order by s\.embedding <=> query_embedding limit least\(greatest\(match_count, 1\), 50\) \* 4/);
        expect(fn).toMatch(/where p_exact and s\.user_id = p_user_id and s\.embedding is not null order by \(s\.embedding <=> query_embedding\) \+ 0 limit least\(greatest\(match_count, 1\), 50\) \* 4/);
    });

    it('keeps the same sections out as before', () => {
        expect(fn).toMatch(/n\.similarity >= match_threshold/);
        expect(fn.match(TURN_GATES)).toHaveLength(1);
    });

    it('replaces the earlier function and stays for the server alone', () => {
        const old = 'uuid, extensions.vector, double precision, integer, uuid, integer';
        expect(sql).toContain(`drop function if exists public.match_turn_sections(${old});`);
        expect(sql).toContain(`revoke all on function public.match_turn_sections(${old}, boolean) from public, anon, authenticated;`);
        expect(sql).toContain(`grant execute on function public.match_turn_sections(${old}, boolean) to service_role;`);
    });

    it('the search asks for the exact branch only when the judge is on', () => {
        expect(squash(src)).toMatch(/admin\.rpc\("match_turn_sections", \{[^}]*\.\.\.\(judge \? \{ p_exact: true \} : \{\}\),? \}\)/);
    });
});

describe('the migration is safe to paste', () => {
    it('loads the vector extension before a function sets the index width', () => {
        expect(flat.indexOf('as load_vector_extension')).toBeGreaterThan(-1);
        expect(flat.indexOf('as load_vector_extension')).toBeLessThan(flat.search(/create function public\.match_turn_sections/i));
    });

    it('holds no personal data', () => {
        expect(sql).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    });
});

-- Search the facts by the question's words, and return the messages they
-- were written out of.
--
-- Found 2026-12-23 on the recall question "What was my goal when I wanted to
-- revisit the distillation process?". The user's message has a typo in
-- "distillation", so the keyword search on messages finds one of the
-- question's rare words in it, not the two it needs. By meaning the message
-- is 0.399 close to the question (2,600 messages closer) and its best fact
-- 0.499 (78 facts closer, under the 0.5 floor). The fact written out of the
-- message spells the words correctly: searched by the question's words, the
-- facts give one message, the right one (measured read-only, without an
-- index: 1.3 s, hence the stored column and index below).
--
-- Same method as keyword_turn_candidates (20261115040000): a word found in
-- more than 200 facts is not a topic word; the rest are weighted by rarity;
-- when the question has two or more such words, a fact must hold two.
-- One row per message (its best fact). The row shape is match_memory_facts'
-- with the score added, so the search reads it the same way.
--
-- New function and new column: nothing existing changes. Apply this before
-- deploying the search_memories that calls keyword_fact_candidates.
--
-- Undo:
--   drop function if exists public.keyword_fact_candidates(uuid, text[], int, uuid, int);
--   drop index if exists public.memory_facts_fact_tsvector_idx;
--   alter table public.memory_facts drop column if exists fact_tsvector;

alter table public.memory_facts
    add column if not exists fact_tsvector tsvector
    generated always as (to_tsvector('english', fact)) stored;

create index if not exists memory_facts_fact_tsvector_idx
    on public.memory_facts using gin (fact_tsvector);

drop function if exists public.keyword_fact_candidates(uuid, text[], int, uuid, int);

create function public.keyword_fact_candidates(
    p_user_id uuid,
    p_terms text[],
    p_limit int default 6,
    p_project_id uuid default null,
    exclude_recent_seconds int default 120
)
returns table (
    id uuid,
    turn_id uuid,
    fact text,
    similarity double precision,
    content text,
    platform text,
    speakers text[],
    created_at timestamptz,
    keyword_score double precision,
    keyword_hits int
)
language plpgsql
stable
set search_path = public, extensions
set statement_timeout = '4s'
set plan_cache_mode = force_custom_plan
as $$
#variable_conflict use_column
declare
    c_cap constant int := 200;
    v_term text;
    v_tq tsquery;
    v_ids uuid[];
    v_total double precision;
    v_all_ids uuid[] := '{}';
    v_all_w double precision[] := '{}';
    v_rare int := 0;
    v_seen text[] := '{}';
    v_any tsquery;
begin
    if p_user_id is null then
        raise exception 'user_id is required';
    end if;

    -- Table size from the planner's statistics: an estimate is enough for a weight.
    select greatest(c.reltuples, 1)::double precision into v_total
    from pg_class c where c.oid = 'public.memory_facts'::regclass;

    foreach v_term in array coalesce(p_terms[1:8], '{}'::text[]) loop
        v_tq := plainto_tsquery('english', v_term);
        continue when numnode(v_tq) = 0 or v_tq::text = any(v_seen);
        v_seen := v_seen || v_tq::text;

        select array_agg(x.id) into v_ids
        from (
            select f.id
            from memory_facts f
            where f.user_id = p_user_id
              and f.fact_tsvector @@ v_tq
            limit c_cap + 1
        ) x;

        continue when v_ids is null or cardinality(v_ids) > c_cap;
        v_rare := v_rare + 1;
        v_any := case when v_any is null then v_tq else v_any || v_tq end;
        v_all_ids := v_all_ids || v_ids;
        v_all_w := v_all_w || array_fill(ln(1 + v_total / cardinality(v_ids)), array[cardinality(v_ids)]);
    end loop;

    if v_rare = 0 then
        return;
    end if;

    return query
    with scored as (
        select u.id as fact_id, sum(u.w) as score, count(*)::int as hits
        from unnest(v_all_ids, v_all_w) as u(id, w)
        group by u.id
        -- One shared word is not evidence when the question has several.
        having count(*) >= least(2, v_rare)
    ),
    per_message as (
        select distinct on (f.turn_id)
               f.id, f.turn_id, f.fact, s.score, s.hits,
               ts_rank(f.fact_tsvector, v_any, 2) as word_rank
        from scored s
        join memory_facts f on f.id = s.fact_id
        where f.user_id = p_user_id
        order by f.turn_id, s.score desc, ts_rank(f.fact_tsvector, v_any, 2) desc
    )
    select m.id, m.turn_id, m.fact, 0::double precision as similarity,
           t.content, t.platform::text, t.speakers, t.created_at::timestamptz,
           m.score::double precision, m.hits
    from per_message m
    join chat_turns t on t.id = m.turn_id
    where t.user_id = p_user_id
      and (t.deflection is null or t.deflection < 0.70)
      and coalesce(t.exclude_from_search, false) = false
      and coalesce(t.is_injection, false) = false
      and public.is_vault_excluded(p_project_id, t.project_id)
      and t.created_at < (now() at time zone 'utc') - make_interval(secs => exclude_recent_seconds)
    order by round(m.score::numeric, 3) desc, m.word_rank desc, t.created_at desc
    limit least(greatest(p_limit, 1), 20);
end;
$$;

revoke all on function public.keyword_fact_candidates(uuid, text[], int, uuid, int) from public, anon, authenticated;
grant execute on function public.keyword_fact_candidates(uuid, text[], int, uuid, int) to service_role;

-- What is in place afterwards: the column, the index and the function (service_role alone).
select
    (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'memory_facts' and column_name = 'fact_tsvector') as column_added,
    (select count(*) from pg_indexes where schemaname = 'public' and indexname = 'memory_facts_fact_tsvector_idx') as index_added,
    (select p.proacl::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'keyword_fact_candidates') as function_access;

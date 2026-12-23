-- The section, fact and time searches compare every stored item of the user,
-- not the approximate vector index.
--
-- Measured 2026-12-23 over the 153 recall questions, the index against an
-- exact comparison with the same gates:
--   - facts (match_memory_facts, which read the index at its default
--     hnsw.ef_search of 40): 22 questions lost at least one of their eight
--     closest facts, 12 of them the closest fact of all;
--   - sections (match_turn_sections, ef_search 200): 4 questions lost one of
--     their eight closest sections;
--   - time pool (nearest_memory_facts, ef_search 200, 100 facts): 21 of the
--     first 77 questions lost one or two of the 100.
-- (20261223010000 did the same for whole messages.)
--
-- "+ 0" on the distance makes the order one the index cannot serve, so the
-- planner compares every row of the user. Measured cost per search: about
-- 0.35 s for the facts (10,680 rows) and about 1 s for the sections (28,892
-- rows). The fact and time searches run only when the judge is on, so they
-- are exact always. The section search also runs without the judge, so it
-- takes p_exact (default false: the index, as before) and search_memories
-- passes true when the judge is on.
--
-- Apply this before deploying the search_memories that passes p_exact.
--
-- Undo: run 20261114010000 (match_turn_sections, after dropping the
-- seven-argument form), 20261128000000 (match_memory_facts) and
-- 20261202000000 (nearest_memory_facts) again, then the two "alter function
-- ... set hnsw.ef_search = 200" statements for match_turn_sections and
-- nearest_memory_facts.

-- The index setting is only known to a session once the vector extension is loaded.
select '[1,2,3]'::extensions.vector operator(extensions.<=>) '[1,2,3]'::extensions.vector as load_vector_extension;

-- Facts: exact always.
create or replace function public.match_memory_facts(
    p_user_id uuid,
    query_embedding extensions.vector,
    match_threshold double precision default 0.5,
    match_count integer default 8,
    p_project_id uuid default null,
    exclude_recent_seconds integer default 120
)
returns table (id uuid, turn_id uuid, fact text, similarity double precision, content text, platform text, speakers text[], created_at timestamptz)
language sql
stable
set search_path = public, extensions
as $$
    with nearest as (
        select f.id, f.turn_id, f.fact,
               (1 - (f.embedding <=> query_embedding))::double precision as similarity
        from public.memory_facts f
        where f.user_id = p_user_id
          and f.embedding is not null
        order by (f.embedding <=> query_embedding) + 0
        limit least(greatest(match_count, 1), 50) * 4
    )
    select n.id, n.turn_id, n.fact, n.similarity,
           t.content, t.platform, t.speakers, t.created_at::timestamptz
    from nearest n
    join public.chat_turns t on t.id = n.turn_id
    where t.user_id = p_user_id
      and n.similarity >= match_threshold
      and (t.deflection is null or t.deflection < 0.70)
      and coalesce(t.exclude_from_search, false) = false
      and coalesce(t.is_injection, false) = false
      and public.is_vault_excluded(p_project_id, t.project_id)
      and t.created_at < (now() at time zone 'utc') - make_interval(secs => exclude_recent_seconds)
    order by n.similarity desc
    limit least(greatest(match_count, 1), 50);
$$;

-- Time pool: exact always. Replacing the function also drops its
-- hnsw.ef_search setting, which an exact comparison does not use.
create or replace function public.nearest_memory_facts(
    p_user_id uuid,
    query_embedding extensions.vector,
    match_threshold double precision default 0.5,
    p_pool integer default 100,
    p_project_id uuid default null,
    exclude_recent_seconds integer default 120
)
returns table (id uuid, turn_id uuid, fact text, similarity double precision, said_at timestamptz, content_key text, labels jsonb)
language sql
stable
set search_path = public, extensions
as $$
    with nearest as (
        select f.id, f.turn_id, f.fact, f.said_at, f.labels,
               (1 - (f.embedding <=> query_embedding))::double precision as similarity
        from public.memory_facts f
        where f.user_id = p_user_id
          and f.embedding is not null
        order by (f.embedding <=> query_embedding) + 0
        limit least(greatest(p_pool, 1), 200)
    )
    select n.id, n.turn_id, n.fact, n.similarity, n.said_at,
           md5(left(regexp_replace(t.content, '^\s*You said\s*', '', 'i'), 200)) as content_key,
           n.labels
    from nearest n
    join public.chat_turns t on t.id = n.turn_id
    where t.user_id = p_user_id
      and n.similarity >= match_threshold
      and (t.deflection is null or t.deflection < 0.70)
      and coalesce(t.exclude_from_search, false) = false
      and coalesce(t.is_injection, false) = false
      and public.is_vault_excluded(p_project_id, t.project_id)
      and t.created_at < (now() at time zone 'utc') - make_interval(secs => exclude_recent_seconds)
    order by n.similarity desc;
$$;

-- Sections: exact when asked. One of the two branches runs.
drop function if exists public.match_turn_sections(uuid, extensions.vector, double precision, integer, uuid, integer);

create function public.match_turn_sections(
    p_user_id uuid,
    query_embedding extensions.vector,
    match_threshold double precision default 0.5,
    match_count integer default 8,
    p_project_id uuid default null,
    exclude_recent_seconds integer default 120,
    p_exact boolean default false
)
returns table (id uuid, turn_id uuid, kind text, section_index integer, heading text, content text, similarity double precision, platform text, speakers text[], created_at timestamptz)
language sql
stable
set search_path = public, extensions
set hnsw.ef_search = 200
as $$
    with nearest as (
        (select s.id, s.turn_id, s.kind, s.section_index, s.heading, s.content,
                (1 - (s.embedding <=> query_embedding))::double precision as similarity
         from public.turn_sections s
         where not p_exact
           and s.user_id = p_user_id
           and s.embedding is not null
         order by s.embedding <=> query_embedding
         limit least(greatest(match_count, 1), 50) * 4)
        union all
        (select s.id, s.turn_id, s.kind, s.section_index, s.heading, s.content,
                (1 - (s.embedding <=> query_embedding))::double precision as similarity
         from public.turn_sections s
         where p_exact
           and s.user_id = p_user_id
           and s.embedding is not null
         order by (s.embedding <=> query_embedding) + 0
         limit least(greatest(match_count, 1), 50) * 4)
    )
    select n.id, n.turn_id, n.kind, n.section_index, n.heading, n.content, n.similarity,
           t.platform, t.speakers, t.created_at::timestamptz
    from nearest n
    join public.chat_turns t on t.id = n.turn_id
    where t.user_id = p_user_id
      and n.similarity >= match_threshold
      and (t.deflection is null or t.deflection < 0.70)
      and coalesce(t.exclude_from_search, false) = false
      and coalesce(t.is_injection, false) = false
      and public.is_vault_excluded(p_project_id, t.project_id)
      and t.created_at < (now() at time zone 'utc') - make_interval(secs => exclude_recent_seconds)
    order by n.similarity desc
    limit least(greatest(match_count, 1), 50);
$$;

revoke all on function public.match_turn_sections(uuid, extensions.vector, double precision, integer, uuid, integer, boolean) from public, anon, authenticated;
grant execute on function public.match_turn_sections(uuid, extensions.vector, double precision, integer, uuid, integer, boolean) to service_role;

-- What is in place afterwards: three functions, service_role alone.
select p.proname, pg_get_function_identity_arguments(p.oid) as args, p.proconfig, p.proacl
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('match_turn_sections', 'match_memory_facts', 'nearest_memory_facts')
order by 1;

-- Labels on facts: what a fact is about (subjects), whether a later statement
-- replaces it (kind), and whose statement it is (source). Written by the
-- extract_facts edge function, one model call per message, and read by the
-- time search. See supabase/functions/_shared/fact-labels.ts.
--
-- The labels are one jsonb object per fact so that a new label can be added
-- without a schema change. labels_v is the rules version the fact was
-- labelled under (null: not labelled yet). An empty object means "tried,
-- unknown": search treats such a fact as it did before labels existed.
--
-- Fact text and embeddings are not touched.

alter table public.memory_facts add column if not exists labels jsonb;
alter table public.memory_facts add column if not exists labels_v smallint;

create index if not exists memory_facts_unlabelled_idx on public.memory_facts (user_id, turn_id)
    where labels_v is null;

-- Messages that have facts not labelled yet (or labelled under older rules),
-- newest first, each with its facts in order.
create or replace function public.turns_needing_fact_labels(
    p_user_id uuid,
    p_limit integer default 20,
    p_version integer default 1
)
returns table (id uuid, content text, facts jsonb)
language sql
stable
set search_path = ''
as $$
    with pending as (
        select f.turn_id, max(f.said_at) as said_at
        from public.memory_facts f
        where f.user_id = p_user_id
          and coalesce(f.labels_v, 0) < p_version
        group by f.turn_id
        order by max(f.said_at) desc nulls last
        limit least(greatest(p_limit, 1), 100)
    )
    select t.id, t.content,
           (select jsonb_agg(jsonb_build_object('id', f.id, 'fact', f.fact) order by f.fact_index)
              from public.memory_facts f
             where f.turn_id = t.id and f.user_id = p_user_id) as facts
    from pending p
    join public.chat_turns t on t.id = p.turn_id and t.user_id = p_user_id
    order by p.said_at desc nulls last;
$$;

create or replace function public.count_turns_needing_fact_labels(
    p_user_id uuid,
    p_version integer default 1
)
returns integer
language sql
stable
set search_path = ''
as $$
    select count(distinct f.turn_id)::int
    from public.memory_facts f
    where f.user_id = p_user_id
      and coalesce(f.labels_v, 0) < p_version;
$$;

-- Store labels for several facts at once: p_labels is a list of
-- { "id": <fact id>, "labels": { ... } }. Only the user's own facts change.
create or replace function public.set_fact_labels(
    p_user_id uuid,
    p_version integer,
    p_labels jsonb
)
returns integer
language sql
set search_path = ''
as $$
    with input as (
        select (item ->> 'id')::uuid as id, coalesce(item -> 'labels', '{}'::jsonb) as labels
        from jsonb_array_elements(p_labels) as item
    ),
    changed as (
        update public.memory_facts f
           set labels = i.labels, labels_v = p_version
          from input i
         where f.id = i.id and f.user_id = p_user_id
        returning 1
    )
    select count(*)::int from changed;
$$;

revoke all on function public.turns_needing_fact_labels(uuid, integer, integer) from public, anon, authenticated;
revoke all on function public.count_turns_needing_fact_labels(uuid, integer) from public, anon, authenticated;
revoke all on function public.set_fact_labels(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.turns_needing_fact_labels(uuid, integer, integer) to service_role;
grant execute on function public.count_turns_needing_fact_labels(uuid, integer) to service_role;
grant execute on function public.set_fact_labels(uuid, integer, jsonb) to service_role;

-- The time search's pool of facts now carries each fact's labels. The return
-- type changes, so the function is dropped and made again; everything else is
-- as in 20261202000000_nearest_memory_facts.sql.
select '[1,2,3]'::extensions.vector <=> '[1,2,3]'::extensions.vector as load_vector_extension;

drop function if exists public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer);

create function public.nearest_memory_facts(
    p_user_id uuid,
    query_embedding extensions.vector,
    match_threshold double precision default 0.5,
    p_pool integer default 100,
    p_project_id uuid default null,
    exclude_recent_seconds integer default 120
)
returns table (
    id uuid,
    turn_id uuid,
    fact text,
    similarity double precision,
    said_at timestamptz,
    content_key text,
    labels jsonb
)
language sql
stable
set search_path to 'public', 'extensions'
as $$
    with nearest as (
        select f.id, f.turn_id, f.fact, f.said_at, f.labels,
               (1 - (f.embedding <=> query_embedding))::double precision as similarity
        from public.memory_facts f
        where f.user_id = p_user_id
          and f.embedding is not null
        order by f.embedding <=> query_embedding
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

alter function public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer)
    set hnsw.ef_search = 200;

revoke all on function public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer) from public, anon, authenticated;
grant execute on function public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer) to service_role;

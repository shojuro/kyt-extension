-- A wider pool of facts for questions that depend on WHEN something was said
-- ("what did I first say about ...", "in early November 2025 ...").
--
-- match_memory_facts returns the 8 closest facts. On a subject the user
-- returns to often that is a small part of what was said, and the first or
-- latest statement is rarely in it. This returns up to 200 of the closest,
-- with the time each was said and a key that is the same for copies of one
-- message (a re-import stores the text again under a later date; Gemini
-- re-imports put "You said" in front). The message text is not returned:
-- search_memories picks a few messages (see _shared/time-intent.ts) and
-- fetches only those.
--
-- Same exclusions as match_memory_facts. Service role only.

-- The index setting below belongs to the vector extension and is only known
-- to a session once the extension's code has been loaded.
select '[1,2,3]'::extensions.vector <=> '[1,2,3]'::extensions.vector as load_vector_extension;

create or replace function public.nearest_memory_facts(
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
    content_key text
)
language sql
stable
set search_path to 'public', 'extensions'
as $$
    with nearest as (
        select f.id, f.turn_id, f.fact, f.said_at,
               (1 - (f.embedding <=> query_embedding))::double precision as similarity
        from public.memory_facts f
        where f.user_id = p_user_id
          and f.embedding is not null
        order by f.embedding <=> query_embedding
        limit least(greatest(p_pool, 1), 200)
    )
    select n.id, n.turn_id, n.fact, n.similarity, n.said_at,
           md5(left(regexp_replace(t.content, '^\s*You said\s*', '', 'i'), 200)) as content_key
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

-- The index search stops after hnsw.ef_search rows (40 by default), so a pool
-- of 100 would never be reached. This raises it for this one function.
alter function public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer)
    set hnsw.ef_search = 200;

revoke all on function public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer) from public, anon, authenticated;
grant execute on function public.nearest_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer) to service_role;

-- memory_facts_on_subjects: only facts close enough in meaning to the question.
--
-- Why: read by label and time alone, a subject with many messages returns its
-- newest (or earliest) messages on any matter. Recall set, 2026-12-09: for
-- "what did I most recently say about whether paying for ChatGPT is worth it"
-- the three newest messages labelled ChatGPT were about other things
-- (closeness 0.32 to 0.48), were shown first, and the judge then passed over
-- both right messages; the question had passed in every run before.
--
-- The floor is the one the time search already uses (0.5). The limit of the
-- closest 100 facts is what this function exists to lift, and that stays
-- lifted: the first RunPod message (536th closest, 0.549) and the last
-- Dropbox message (0.520) are above the floor.
--
-- Without a question vector the function behaves as before (no floor,
-- similarity 0), so a caller that does not pass one keeps working.
--
-- The argument list changes, so the old function is dropped first.

drop function if exists public.memory_facts_on_subjects(uuid, text[], boolean, integer, uuid, integer);

create or replace function public.memory_facts_on_subjects(
    p_user_id uuid,
    p_subjects text[],
    p_latest boolean default false,
    p_limit integer default 40,
    p_project_id uuid default null,
    exclude_recent_seconds integer default 120,
    query_embedding extensions.vector default null,
    match_threshold double precision default 0.5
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
set search_path = 'public', 'extensions'
as $$
    select f.id, f.turn_id, f.fact,
           case when query_embedding is null or f.embedding is null then 0
                else 1 - (f.embedding <=> query_embedding) end::double precision as similarity,
           f.said_at,
           md5(left(regexp_replace(t.content, '^\s*You said\s*', '', 'i'), 200)) as content_key,
           f.labels
    from public.memory_facts f
    join public.chat_turns t on t.id = f.turn_id
    where f.user_id = p_user_id
      and t.user_id = p_user_id
      and f.said_at is not null
      and f.labels ->> 'source' is distinct from 'quoted'
      and (query_embedding is null
           or (f.embedding is not null and 1 - (f.embedding <=> query_embedding) >= match_threshold))
      and exists (
          select 1
          from jsonb_array_elements_text(
                   case when jsonb_typeof(f.labels -> 'subjects') = 'array' then f.labels -> 'subjects' else '[]'::jsonb end
               ) as s(name)
          cross join lateral (select btrim(regexp_replace(lower(s.name), '[^[:alnum:]]+', ' ', 'g')) as k) as label
          cross join unnest(p_subjects) as n(name)
          cross join lateral (select btrim(regexp_replace(lower(n.name), '[^[:alnum:]]+', ' ', 'g')) as k) as wanted
          where length(wanted.k) >= 3
            and length(label.k) >= 3
            and (position(' ' || wanted.k || ' ' in ' ' || label.k || ' ') > 0
                 or position(' ' || label.k || ' ' in ' ' || wanted.k || ' ') > 0)
      )
      and (t.deflection is null or t.deflection < 0.70)
      and coalesce(t.exclude_from_search, false) = false
      and coalesce(t.is_injection, false) = false
      and public.is_vault_excluded(p_project_id, t.project_id)
      and t.created_at < (now() at time zone 'utc') - make_interval(secs => exclude_recent_seconds)
    order by case when p_latest then f.said_at end desc nulls last,
             case when not p_latest then f.said_at end asc nulls last,
             f.id
    limit least(greatest(p_limit, 1), 200);
$$;

revoke all on function public.memory_facts_on_subjects(uuid, text[], boolean, integer, uuid, integer, extensions.vector, double precision) from public, anon, authenticated;
grant execute on function public.memory_facts_on_subjects(uuid, text[], boolean, integer, uuid, integer, extensions.vector, double precision) to service_role;

-- Facts labelled with a named subject, earliest or newest first.
--
-- Why: a question such as "what did I first say about X" needs the earliest
-- message about X. The time search reads the 100 facts closest in meaning to
-- the question, and the earliest statement is often not among them (recall
-- set, 2026-12-03: the first RunPod message was the 536th closest fact and
-- the earliest of 13 messages labelled RunPod). This reads by label and time
-- instead. See supabase/functions/_shared/time-intent.ts (addSubjectTurns).
--
-- p_subjects are names reduced to lower-case words ("pop os", "claude code"),
-- as subjectKey() in fact-labels.ts writes them. A fact matches when one of
-- its subject labels, reduced the same way, contains a given name as whole
-- words, or the reverse ("Claude Max" for "claude", and "Claude" for "claude
-- max"). Quoted material is left out. The same messages are left out as in
-- nearest_memory_facts (hidden, deflections, injected context, vault).
--
-- Read-only. One pass over the user's facts; an index on the labels is not
-- needed at one user's volume and should be added before many users.

create or replace function public.memory_facts_on_subjects(
    p_user_id uuid,
    p_subjects text[],
    p_latest boolean default false,
    p_limit integer default 40,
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
set search_path = 'public', 'extensions'
as $$
    select f.id, f.turn_id, f.fact, 0::double precision as similarity, f.said_at,
           md5(left(regexp_replace(t.content, '^\s*You said\s*', '', 'i'), 200)) as content_key,
           f.labels
    from public.memory_facts f
    join public.chat_turns t on t.id = f.turn_id
    where f.user_id = p_user_id
      and t.user_id = p_user_id
      and f.said_at is not null
      and f.labels ->> 'source' is distinct from 'quoted'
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

revoke all on function public.memory_facts_on_subjects(uuid, text[], boolean, integer, uuid, integer) from public, anon, authenticated;
grant execute on function public.memory_facts_on_subjects(uuid, text[], boolean, integer, uuid, integer) to service_role;

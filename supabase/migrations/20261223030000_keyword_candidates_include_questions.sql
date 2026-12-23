-- Let the keyword search return messages flagged as questions, when asked.
--
-- Found 2026-12-23 on the recall question "Which narrative did I ask you to
-- continue with when we were talking about CIPS?". The user's message that
-- names CIPS and the narrative is flagged is_question, and this function left
-- every such message out. "cips" is in four of the user's messages; without
-- the question filter this one ranks first. No other search found it
-- (similarity to the question 0.542, with 134 messages closer).
--
-- The whole-message search stopped leaving questions out for the judge on
-- 2026-12-10 (20261210000000, p_include_questions). This is the same switch
-- for keywords: default false (as before); search_memories passes true, since
-- the keyword lane runs only when the judge reads the results. Attempts to
-- recall ("what did I say about X?") are still dropped in code
-- (_shared/recall-attempts.ts).
--
-- The body is 20261115040000 with that one condition changed; the settings
-- are those of 20261115040000 and 20261115070000.
--
-- Apply this before deploying the search_memories that passes
-- p_include_questions to this function.
--
-- Undo: drop the six-argument function, run 20261115040000 and
-- 20261115070000 again.

drop function if exists public.keyword_turn_candidates(uuid, text[], int, uuid, uuid);

create function public.keyword_turn_candidates(
    p_user_id uuid,
    p_terms text[],
    p_limit int default 10,
    p_project_id uuid default null,
    p_profile_id uuid default null,
    p_include_questions boolean default false
)
returns table (
    id uuid,
    content text,
    conversation_id text,
    speakers text[],
    created_at timestamptz,
    platform text,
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
    from pg_class c where c.oid = 'public.chat_turns'::regclass;

    foreach v_term in array coalesce(p_terms[1:8], '{}'::text[]) loop
        v_tq := plainto_tsquery('english', v_term);
        continue when numnode(v_tq) = 0 or v_tq::text = any(v_seen);
        v_seen := v_seen || v_tq::text;

        select array_agg(x.id) into v_ids
        from (
            select ct.id
            from chat_turns ct
            where ct.user_id = p_user_id
              and ct.content_tsvector @@ v_tq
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
        select u.id as turn_id, sum(u.w) as score, count(*)::int as hits
        from unnest(v_all_ids, v_all_w) as u(id, w)
        group by u.id
        -- One shared word is not evidence when the question has several.
        having count(*) >= least(2, v_rare)
        order by sum(u.w) desc
        limit 200
    )
    select ct.id, ct.content, ct.conversation_id, ct.speakers,
           ct.created_at::timestamptz, ct.platform::text,
           s.score::double precision, s.hits
    from scored s
    join chat_turns ct on ct.id = s.turn_id
    where ct.user_id = p_user_id
      and ct.embedding is not null
      and (p_include_questions or ct.is_question is not true)
      and (ct.deflection is null or ct.deflection < 0.70)
      and ct.exclude_from_search is not true
      and ct.is_injection is not true
      and ct.created_at::timestamptz < now() - interval '120 seconds'
      and (p_profile_id is null or ct.profile_id = p_profile_id)
      and (p_project_id is null or ct.project_id = p_project_id)
      and public.is_vault_excluded(p_project_id, ct.project_id)
    -- Equal scores are common (several messages hold all the rare words).
    -- Among them, the message that is most about those words comes first:
    -- word frequency divided by length. Newest-first put test chatter that
    -- mentions a term once above the reply that explains it.
    order by round(s.score::numeric, 3) desc,
             ts_rank(ct.content_tsvector, v_any, 2) desc,
             ct.created_at desc
    limit least(greatest(p_limit, 1), 20);
end;
$$;

revoke all on function public.keyword_turn_candidates(uuid, text[], int, uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.keyword_turn_candidates(uuid, text[], int, uuid, uuid, boolean) to service_role;

-- What is in place afterwards: one function, six arguments, service_role alone.
select pg_get_function_identity_arguments(p.oid) as args, p.proconfig, p.proacl
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'keyword_turn_candidates';

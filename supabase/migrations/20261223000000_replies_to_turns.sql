-- The reply that followed each of the user's messages named: the very next
-- message of the same conversation, when an assistant said it within the hour.
--
-- Why: recall set, batch 3, 2026-12-23. "How did you explain standard error
-- to me?" found the user's own 'What is "stderr"?' (second closest message of
-- all) but not the reply, a table of I/O streams only 0.22 close to the
-- question. The search now follows a matched short question to its reply and
-- lets the judge decide (supabase/functions/_shared/reply-lane.ts).
--
-- The reply passes the same gates as the whole-message search
-- (match_messages_with_gravity): not deflecting, not excluded from search,
-- not an injected memory, not in a vault closed to this project.

create or replace function public.replies_to_turns(
    p_user_id uuid,
    p_turn_ids uuid[],
    p_project_id uuid default null
)
returns table (
    question_id uuid,
    id uuid,
    content text,
    platform text,
    speakers text[],
    created_at timestamptz,
    start_timestamp bigint
)
language sql
stable
security definer
set search_path = 'public', 'extensions'
as $$
    select q.id as question_id, r.id, r.content, r.platform::text, r.speakers,
           r.created_at::timestamptz, r.start_timestamp
    from public.chat_turns q
    cross join lateral (
        select n.*
        from public.chat_turns n
        where n.user_id = p_user_id
          and n.conversation_id = q.conversation_id
          and n.start_timestamp > q.start_timestamp
        order by n.start_timestamp asc
        limit 1
    ) r
    where p_user_id is not null
      and q.user_id = p_user_id
      and q.id = any (p_turn_ids[1:20])
      and q.speakers = array['user']
      and r.speakers = array['assistant']
      and r.start_timestamp - q.start_timestamp <= 3600000
      and (r.deflection is null or r.deflection < 0.70)
      and (r.exclude_from_search is null or r.exclude_from_search = false)
      and (r.is_injection is null or r.is_injection = false)
      and public.is_vault_excluded(p_project_id, r.project_id)
      and (p_project_id is null or r.project_id = p_project_id);
$$;

-- Only the server calls this (search_memories, with the service key).
revoke all on function public.replies_to_turns(uuid, uuid[], uuid) from public, anon, authenticated;
grant execute on function public.replies_to_turns(uuid, uuid[], uuid) to service_role;

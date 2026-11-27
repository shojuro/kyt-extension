-- Facts: short statements of what the user said, written out of each of
-- their own messages by the extract_facts edge function and read by
-- search_memories as a way to find the message. A fact is never injected;
-- the message it points to is. See supabase/functions/_shared/memory-facts.ts.

create table if not exists public.memory_facts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    turn_id uuid not null references public.chat_turns(id) on delete cascade,
    fact_index integer not null,
    fact text not null,
    said_at timestamptz,                          -- when the source message was written
    embedding extensions.vector(1024),
    created_at timestamptz not null default now(),
    unique (turn_id, fact_index)
);

create index if not exists memory_facts_user_idx on public.memory_facts (user_id);
create index if not exists memory_facts_turn_idx on public.memory_facts (turn_id);
create index if not exists memory_facts_embedding_idx on public.memory_facts
    using hnsw (embedding extensions.vector_cosine_ops);

alter table public.memory_facts enable row level security;

-- A signed-in user can read their own facts. Writes go through the edge
-- function with the service role, which bypasses row-level security.
drop policy if exists "memory_facts_select_own" on public.memory_facts;
create policy "memory_facts_select_own" on public.memory_facts
    for select to authenticated
    using (auth.uid() = user_id);

revoke all on public.memory_facts from anon;
revoke insert, update, delete on public.memory_facts from authenticated;

-- The user's own messages that have not been read for facts yet (or were read
-- from older content or by older rules). Messages typed into coding tools are
-- left out for now: they are mostly instructions and pasted output. The
-- outcome is recorded in chat_turns.metadata.facts ({ v, len, n }).
create or replace function public.turns_needing_facts(
    p_user_id uuid,
    p_limit integer default 20,
    p_min_chars integer default 120,
    p_version integer default 1
)
returns table (id uuid, content text, content_len integer, created_at timestamptz)
language sql
stable
set search_path = ''
as $$
    select t.id, t.content, length(t.content), t.created_at::timestamptz
    from public.chat_turns t
    where t.user_id = p_user_id
      and t.speakers = array['user']::text[]
      and t.platform not ilike '%code%'
      and length(t.content) >= p_min_chars
      and coalesce(t.is_injection, false) = false
      and coalesce(t.exclude_from_search, false) = false
      and (
          t.metadata -> 'facts' is null
          or coalesce((t.metadata -> 'facts' ->> 'v')::int, 0) < p_version
          or (t.metadata -> 'facts' ->> 'len')::int is distinct from length(t.content)
      )
      -- a message that failed three times is left alone until its content changes
      and coalesce((t.metadata -> 'facts' ->> 'failed')::int, 0) < 3
    order by t.created_at desc
    limit least(greatest(p_limit, 1), 100);
$$;

create or replace function public.count_turns_needing_facts(
    p_user_id uuid,
    p_min_chars integer default 120,
    p_version integer default 1
)
returns integer
language sql
stable
set search_path = ''
as $$
    select count(*)::int
    from public.chat_turns t
    where t.user_id = p_user_id
      and t.speakers = array['user']::text[]
      and t.platform not ilike '%code%'
      and length(t.content) >= p_min_chars
      and coalesce(t.is_injection, false) = false
      and coalesce(t.exclude_from_search, false) = false
      and (
          t.metadata -> 'facts' is null
          or coalesce((t.metadata -> 'facts' ->> 'v')::int, 0) < p_version
          or (t.metadata -> 'facts' ->> 'len')::int is distinct from length(t.content)
      )
      and coalesce((t.metadata -> 'facts' ->> 'failed')::int, 0) < 3;
$$;

-- Record the outcome of reading one message, without touching the other keys
-- of chat_turns.metadata.
create or replace function public.mark_turn_facts(
    p_user_id uuid,
    p_turn_id uuid,
    p_info jsonb
)
returns void
language sql
set search_path = ''
as $$
    update public.chat_turns
    set metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object('facts', p_info)
    where id = p_turn_id and user_id = p_user_id;
$$;

-- Facts closest to a query embedding, each with the message it came from,
-- under the same exclusions as the turn search: deflections, excluded and
-- injected turns, vault scoping, and the last two minutes.
create or replace function public.match_memory_facts(
    p_user_id uuid,
    query_embedding extensions.vector(1024),
    match_threshold double precision default 0.5,
    match_count integer default 8,
    p_project_id uuid default null,
    exclude_recent_seconds integer default 120
)
returns table (
    id uuid,
    turn_id uuid,
    fact text,
    similarity double precision,
    content text,
    platform text,
    speakers text[],
    created_at timestamptz
)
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
        order by f.embedding <=> query_embedding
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

revoke all on function public.turns_needing_facts(uuid, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.count_turns_needing_facts(uuid, integer, integer) from public, anon, authenticated;
revoke all on function public.mark_turn_facts(uuid, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.match_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer) from public, anon, authenticated;
grant execute on function public.turns_needing_facts(uuid, integer, integer, integer) to service_role;
grant execute on function public.count_turns_needing_facts(uuid, integer, integer) to service_role;
grant execute on function public.mark_turn_facts(uuid, uuid, jsonb) to service_role;
grant execute on function public.match_memory_facts(uuid, extensions.vector, double precision, integer, uuid, integer) to service_role;

-- The embedding of a question, kept per user for 30 days, so the same
-- question is searched with the same vector every time and is not embedded
-- again. See supabase/functions/_shared/query-vector-cache.ts.
--
-- query_key is a SHA-256 of the embedding model's name and the question; the
-- question's text is not stored. Only the service role reads or writes the
-- table: row-level security is on and there is no policy.

create table if not exists public.query_vector_cache (
    user_id uuid not null,
    query_key text not null,
    embedding extensions.vector(1024) not null,
    created_at timestamptz not null default now(),
    primary key (user_id, query_key)
);

create index if not exists query_vector_cache_created_idx on public.query_vector_cache (created_at);

alter table public.query_vector_cache enable row level security;
revoke all on public.query_vector_cache from public, anon, authenticated;
grant select, insert, update, delete on public.query_vector_cache to service_role;

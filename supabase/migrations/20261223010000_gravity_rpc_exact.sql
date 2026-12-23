-- match_messages_with_gravity: let a caller ask for an exact search.
--
-- Why: the 50 closest messages come from an HNSW index, which is approximate.
-- For "How did you explain standard error to me?" (recall set, 2026-12-23) the
-- closest searchable message of all, the user's own 'What is "stderr"?' at
-- 0.654, was not among the 50 returned, at ef_search 200. Compared with an
-- exact search over the 153 recall questions, the index lost one of the ten
-- closest messages for four questions and the closest of all for two.
--
-- With p_exact = true every one of the user's searchable messages is compared
-- (0.3 to 0.5 s for about 22,000 messages when measured; the index takes about 10 ms).
-- The search that hands its candidates to a judge passes it; the judge call
-- itself takes over a second. A caller that does not pass it reads the index
-- exactly as before.
--
-- The argument list changes, so the old function is dropped first. Apply this
-- before deploying the function code that passes p_exact.

-- The setting hnsw.ef_search is only known once the vector extension is loaded
-- in this session (the same step as in 20261115060000).
select '[1,2,3]'::extensions.vector <=> '[1,2,3]'::extensions.vector as load_vector_extension;

drop function if exists public.match_messages_with_gravity(extensions.vector, double precision, integer, integer, uuid, uuid[], uuid, text, uuid, integer, boolean);

create or replace function public.match_messages_with_gravity(
    query_embedding extensions.vector,
    match_threshold double precision default 0.5,
    match_count integer default 10,
    exclude_recent_seconds integer default 120,
    p_user_id uuid default null,
    boost_entity_ids uuid[] default null,
    p_profile_id uuid default null,
    p_platform text default null,
    p_project_id uuid default null,
    p_candidate_pool integer default 50,
    p_include_questions boolean default false,
    p_exact boolean default false
)
returns table(id uuid, content text, contextual_content text, turn_range text, conversation_id text, speakers text[], topics text[], created_at timestamp with time zone, vector_similarity double precision, gravity_score double precision, impact_score integer, intimacy_level integer, access_count integer, last_accessed timestamp with time zone, entity_boost boolean, platform text, content_category text)
language plpgsql
stable security definer
set "hnsw.ef_search" to '200'
as $function$
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'user_id is required for security (RLS enforcement)';
  END IF;
  IF match_count < 1 OR match_count > 100 THEN
    RAISE EXCEPTION 'match_count must be between 1 and 100, got %', match_count;
  END IF;

  RETURN QUERY
  WITH vector_candidates AS (
    -- Stage 1: the candidate_pool closest rows. Read from the HNSW index, or,
    -- when p_exact, by comparing every one of the user's messages (the "+ 0"
    -- keeps the planner off the index). Only one branch runs.
    (
      SELECT
        ct.id, ct.content, ct.contextual_content,
        ct.turn_range::TEXT AS turn_range, ct.conversation_id,
        ct.speakers, ct.topics,
        ct.created_at::TIMESTAMPTZ AS created_at,
        (1 - (ct.embedding <=> query_embedding))::FLOAT AS vector_similarity,
        ct.impact_score, ct.intimacy_level, ct.access_count, ct.last_accessed,
        ct.valence, ct.arousal, ct.content_category, ct.platform,
        ct.is_question, ct.profile_id, ct.project_id
      FROM chat_turns ct
      WHERE NOT p_exact
        AND ct.user_id = p_user_id
        AND ct.embedding IS NOT NULL
        AND (ct.deflection IS NULL OR ct.deflection < 0.70)
        AND (ct.exclude_from_search IS NULL OR ct.exclude_from_search = FALSE)
        AND (ct.is_injection IS NULL OR ct.is_injection = FALSE)
        AND is_vault_excluded(p_project_id, ct.project_id)
      ORDER BY ct.embedding <=> query_embedding
      LIMIT p_candidate_pool
    )
    UNION ALL
    (
      SELECT
        ct.id, ct.content, ct.contextual_content,
        ct.turn_range::TEXT AS turn_range, ct.conversation_id,
        ct.speakers, ct.topics,
        ct.created_at::TIMESTAMPTZ AS created_at,
        (1 - (ct.embedding <=> query_embedding))::FLOAT AS vector_similarity,
        ct.impact_score, ct.intimacy_level, ct.access_count, ct.last_accessed,
        ct.valence, ct.arousal, ct.content_category, ct.platform,
        ct.is_question, ct.profile_id, ct.project_id
      FROM chat_turns ct
      WHERE p_exact
        AND ct.user_id = p_user_id
        AND ct.embedding IS NOT NULL
        AND (ct.deflection IS NULL OR ct.deflection < 0.70)
        AND (ct.exclude_from_search IS NULL OR ct.exclude_from_search = FALSE)
        AND (ct.is_injection IS NULL OR ct.is_injection = FALSE)
        AND is_vault_excluded(p_project_id, ct.project_id)
      ORDER BY (ct.embedding <=> query_embedding) + 0
      LIMIT p_candidate_pool
    )
  )
  -- Stage 2: Compute gravity only for the candidate pool
  SELECT
    vc.id, vc.content, vc.contextual_content, vc.turn_range,
    vc.conversation_id, vc.speakers, vc.topics, vc.created_at,
    vc.vector_similarity,
    calculate_gravity_score(
      vc.vector_similarity,
      COALESCE(vc.impact_score, 0), COALESCE(vc.intimacy_level, 0),
      vc.created_at, COALESCE(vc.last_accessed, vc.created_at),
      COALESCE(vc.access_count, 0), vc.valence, vc.arousal,
      COALESCE(vc.content_category, 'emotional')
    )::FLOAT AS gravity_score,
    vc.impact_score::INT, vc.intimacy_level::INT,
    vc.access_count::INT, vc.last_accessed::TIMESTAMPTZ,
    CASE
      WHEN boost_entity_ids IS NOT NULL AND EXISTS (
        SELECT 1 FROM entity_mentions em
        WHERE em.chat_turn_id = vc.id AND em.entity_id = ANY(boost_entity_ids)
      ) THEN TRUE ELSE FALSE
    END AS entity_boost,
    vc.platform::TEXT,
    COALESCE(vc.content_category, 'emotional')::TEXT AS content_category
  FROM vector_candidates vc
  WHERE vc.vector_similarity > match_threshold
    AND vc.created_at < NOW() - (exclude_recent_seconds || ' seconds')::INTERVAL
    AND (p_include_questions OR vc.is_question IS NULL OR vc.is_question = FALSE)
    AND (p_profile_id IS NULL OR vc.profile_id = p_profile_id)
    AND (p_platform IS NULL OR vc.platform = p_platform)
    AND (p_project_id IS NULL OR vc.project_id = p_project_id)
  ORDER BY gravity_score DESC
  LIMIT match_count;
END;
$function$;

-- Only the server calls this (search_memories, with the service key).
revoke all on function public.match_messages_with_gravity(extensions.vector, double precision, integer, integer, uuid, uuid[], uuid, text, uuid, integer, boolean, boolean) from public, anon, authenticated;
grant execute on function public.match_messages_with_gravity(extensions.vector, double precision, integer, integer, uuid, uuid[], uuid, text, uuid, integer, boolean, boolean) to service_role;

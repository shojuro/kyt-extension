-- Make the whole-message and section searches read more of the index, so the
-- same question gets the same candidates every time.
--
-- Found 2026-12-02: one recall question ("what changed after I stopped
-- juicing") was shown two different candidate lists across fifteen runs that
-- day: 7 messages over the 0.5 floor in ten runs, 22 or 23 in five. The
-- question's embedding is identical every time (checked: eight embeddings of
-- the same text, cosine 1, largest difference 0). An exact count with a nearby
-- vector finds 23 messages over the floor, so the list of 7 is the index
-- search stopping early (hnsw.ef_search is 40 by default) and missing the
-- closest messages. Which database connection gives which list was not
-- established.
--
-- This sets the limit to 200 for these two functions only. The candidate pool
-- stays at 50 and the floor at 0.5. (20261115050000 tried 200 together with a
-- pool of 100 and a floor of 0.4, and was undone for speed and no gain; this
-- is the index setting alone.)
--
-- Undo:
--   alter function public.match_messages_with_gravity(extensions.vector, double precision, integer, integer, uuid, uuid[], uuid, text, uuid, integer) reset hnsw.ef_search;
--   alter function public.match_turn_sections(uuid, extensions.vector, double precision, integer, uuid, integer) reset hnsw.ef_search;

-- The setting is only known to a session once the vector extension is loaded.
select '[1,2,3]'::extensions.vector <=> '[1,2,3]'::extensions.vector as load_vector_extension;

alter function public.match_messages_with_gravity(
    extensions.vector, double precision, integer, integer, uuid, uuid[], uuid, text, uuid, integer
) set hnsw.ef_search = 200;

alter function public.match_turn_sections(
    uuid, extensions.vector, double precision, integer, uuid, integer
) set hnsw.ef_search = 200;

select p.proname, p.proconfig
from pg_proc p
where p.proname in ('match_messages_with_gravity', 'match_turn_sections')
order by 1;

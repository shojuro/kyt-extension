-- Undo 20261202010000: reading 200 rows of the index made every search too slow
-- on this database size.
--
-- Recall set, 2026-12-02 ("index limit 200"): searches took 9 to 24 s where they
-- had taken about 4 s, and four questions scored nothing because the extension
-- stopped waiting (the server answered two of them correctly after 23 and 24 s).
-- The database has 224 MB of shared memory and the three vector indexes are
-- about 476 MB together, so a thorough search reads from disk.
--
-- The finding stands: at the default limit of 40 the search often misses the
-- closest messages. The fix needs more database memory, not this setting alone.

select '[1,2,3]'::extensions.vector <=> '[1,2,3]'::extensions.vector as load_vector_extension;

alter function public.match_messages_with_gravity(
    extensions.vector, double precision, integer, integer, uuid, uuid[], uuid, text, uuid, integer
) reset hnsw.ef_search;

alter function public.match_turn_sections(
    uuid, extensions.vector, double precision, integer, uuid, integer
) reset hnsw.ef_search;

select p.proname, p.proconfig
from pg_proc p
where p.proname in ('match_messages_with_gravity', 'match_turn_sections')
order by 1;

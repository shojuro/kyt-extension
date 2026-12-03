# Recall roadmap

Working guide for getting K.Y.T.'s recall to the level of the best published
memory systems. Agreed with the founder on 2026-11-15. Update the checkboxes
and the results table as work lands; do not start a later phase to dodge a
failing earlier one.

## The rule

Every change to search, capture or storage is judged by the recall test set,
run before and after. A change ships when it fixes questions and breaks none,
or when what it breaks is understood and accepted in writing here. Numbers
set from one or two searches are placeholders until the set confirms them.

## Where the design stands

| Part | Strong systems | K.Y.T. on 2026-11-15 |
|---|---|---|
| Finding candidates | Meaning and exact words, fused | Meaning only |
| Deciding relevance | One learned stage over all candidates | A model judge on sections only; the reranker was failing silently |
| Stored unit | An exchange (question with answer), plus facts | Single messages |
| Facts that change | Added, updated, retired, dated | Memory cards only; nothing ever marked replaced |
| Scoring | Relevance first, recency as tiebreak | Relevance multiplied by time decay; year-old turns score near zero |
| Rules | Few | Many hand-set penalties and thresholds |
| Tuning | A fixed question set on every change | A benchmark exists; recent thresholds set by hand |

## Phase 0 — Measure (in progress)

- [x] Scoring library and runners: `src/recall-eval-lib.js`, `src/recall-eval-runner.js`, `validation/recall-eval/run.mjs`
- [x] First question set, 52 questions, private (`validation/user_data/`, not in git)
- [ ] Founder reviews the questions; expected answers widened where a sibling turn also answers
- [x] Baseline run recorded in the results table below (2026-11-15: 24 of 52)
- [ ] Add questions whenever a real failure is found (each bug becomes a question)
- [x] Same question, same query vector. Found 2026-12-02 (server logs, three full runs): the embedding service returns a slightly different vector for the same question text from one call to the next, so the top similarities shift by about 0.003 to 0.01 and one or two of the roughly 24 passages shown to the judge change, in every lane (62 of 86 questions shifted across the three runs; 37 of 86 had a different shown list between two runs minutes apart). The fallback host explains only a few (5 fallbacks in that window). The earlier check that found identical vectors made its 8 calls in one burst. Proposed: keep the query vector per question text for a period, so a run can be repeated and a score change means a code change. Needs the founder's go (a new table and a deploy) Built 2026-12-03 on the founder's go: `_shared/query-vector-cache.ts`, table `query_vector_cache` (hash of the question, not its text; service role only; 30 days). Confirmed 2026-12-03: the second of two runs used the stored vector for all 90 questions and the judge was shown the same passages. It also showed two things: (1) the judge itself varies on an identical list (29 passages marked relevant in one run, 10 in the next), which is the remaining source of flips; (2) time-chatgpt-worth-latest had passed partly by luck: the pasted transcript still reached the judge through the fact lane and was ranked first. A judge rule (quoted material is not the user's own statement) fixed it: 90 of 90 on the run after. Repeat run 2026-12-03 (judge-quoted-2): the question passed again (rank 2, transcript not returned). That run recorded 86 of 90, and the four misses were not search misses: the browser's 22 s pipeline limit fired before the request left (gaps of 25 to 50 s between searches in the server log, nothing from the browser reaching the server in them), and the server then returned the expected message for at least three of the four. Three no-answer questions hit the same stall and were counted as passes for the wrong reason. The runner now repeats a search that did not finish and records an error instead of an empty answer (`src/recall-eval-runner.js`). Also seen: the judge sometimes replies with a bare list instead of the agreed object (2 of 1,283 judge calls in 24 h); search then falls back to similarity order. Not fixed. Open: the judge's own variation

Done when: a baseline exists and the founder accepts the set as representative.

## Phase 1 — Find the right candidates

- [x] Log what the judge is shown and what it replies (passage ids and keyword terms added 2026-11-15)
- [ ] Keyword lane for sections: sections containing the question's distinctive words join the candidates
- [x] Keyword lane for whole turns (`keyword_turn_candidates`, `_shared/keyword-lane.ts`; live 2026-11-15, measured below)
- [x] Wider pool from the meaning search: tried 2026-11-15 and withdrawn (see results). The judge sees the closest 10 either way; the questions still failing already had 10 shown.
- [ ] Strip question scaffolding ("what did you tell me about") from the text that is embedded for search, if the set shows it helps

Done when: no question fails because the right turn was never a candidate.

## Phase 2 — One judge decides

- [ ] Extend the model judge from sections to all candidates (turns, sections, cards)
- [ ] Remove the reranker call from the main path, or give it a working host
- [ ] Retire penalties the judge makes redundant, one at a time, each checked against the set

Done when: relevance is decided in one place and the "returned nothing wrong" questions still pass.

## Phase 3 — Store exchanges

- [ ] Link each reply to the message it answers
- [ ] Embed a reply together with its question; sections carry the question too
- [ ] Show the pair when injecting
- [ ] Backfill existing turns (about 5,000 replies; embeddings only)

Done when: "what did you tell me about X" finds the reply through the question that prompted it.

## Phase 4 — Facts that stay current

- [ ] Merge duplicate entities (same name, different type)
- [x] Part A: facts written out of the user's own messages (`extract_facts`, `memory_facts`, fact lane in `search_memories`). Deployed 2026-11-28; backlog read 2026-11-30 (3,932 messages, 10,093 facts, $1.60); measured 2026-11-30: 58 of 60, own statements 15 of 16. Still to do: tune `FACT_CANDIDATE_SIMILARITY` by the set, then run the held-back half once
- [x] Part B, first half: true dates (2026-12-02) and the time search for "first", "latest" and named periods (2026-12-02: 82 of 86)
- [ ] Part B, second half: "replaced by"
- [x] Labels on facts (2026-12-03): subject, kind and source on all 10,252 facts, one model call per message, stored as one object per fact (`_shared/fact-labels.ts`, migration `20261202010000_fact_labels.sql`, `KYT_DEBUG.labelFacts()`); new facts are labelled as they are written. The time search leaves out quoted material and, for "first" and "latest", facts not about a subject the question names; unlabelled facts are kept and a label that would leave nothing is not applied. Measured on the working set (90 questions, 4 new ones on other subjects): 87 before, 90 after; time-chatgpt-worth-latest fixed. Two lessons: a general phrase carried as a subject ("memory extension") broke time-price-first until a subject had to be written as a name in the question; the first "quoted" rule marked the user's own claims about others (prompt versions 1 to 3). Hand checks: "quoted" about 30 right of 40 read (5% of facts are quoted); 5% of subjects are general phrases, now inert. Open: `kind` came out 85% "current" and is not used by search, rework before use; run-to-run variation is still two or three questions; held-back questions run once on 2026-12-03: 13 of 16 (the 11 older ones 10 of 11, was 9 of 11; the 5 new ones 3 of 5), working set 89 of 90 in the same run (dodge-charger, a judge-stage flip). Held-back misses, not tuned against: time-runpod-first and time-memory-ext-first never reached the judge (with a named subject the similarity margin still decides which on-subject facts are candidates); time-claude-code-first returned another statement from the same first day. Next idea, to be measured on new working questions only: with a named subject, rank on-subject facts by time without the margin
- [ ] Background to the item above (noted 2026-12-02): a small ontology, in this order. (1) One flag per fact, "single current value" or "accumulates", plus a subject key for the single-value ones (for example subscription: ChatGPT). Measured case: time-chatgpt-worth-latest fails because a similarity cutoff decides what is on the subject. (2) Later, about six entity types and a handful of typed links, once "which Jane" questions exist in the set and fail. Risks: every type is something extraction can get wrong; it does not fix finding. Needs its own "what is it now" questions, measured before and after
- [ ] Refresh cards when new evidence arrives, not monthly

Done when: questions about current state ("what is my X now") return the latest value.

## Phase 5 — Graph, only if it earns it

- [ ] Weight relationships by repeat count; ignore single co-occurrences
- [ ] Measure the graph walk on the set with it on and off
- [ ] "Related names" query expansion stays off unless the set shows a gain

## Remove or simplify

- [ ] Time decay out of factual ranking (keep for emotional content if the set supports it)
- [ ] Hand-set thresholds replaced by values the set supports: fast-path scale, section floor and gap, outline rule
- [ ] Page capture retired per platform once re-import is proven there (done for ChatGPT, with a 24-hour fallback)
- [x] Per-chunk question generation during sync (off 2026-11-14; nothing read it)
- [ ] Unused or broken readers: `loadDynamicSynonyms` (wrong column names), the 3-argument `upsert_entity_relationship`

## Capture work that recall depends on

- [ ] Claude Code sessions are not being stored (newest turn 2026-06-10)
- [ ] Gemini re-import fails (`GEMINI_RPC_EMPTY_RESPONSE`)
- [ ] Voice chats: confirm whether memory can be injected
- [ ] Mixed-speaker and mislabelled turns from older page capture
- [ ] Synthetic and test content still searchable (found 2026-12-02): 57 scripted sample messages on the `cli` platform, and about 40 short test conversations on Claude and Gemini. Review file and a hide file for the 57 are with the founder

## Results

Run inside the extension, which uses the signed-in session and the real
pipeline: in the service-worker console,
`r = await KYT_DEBUG.runRecallSet({ label: "<what changed>" })`. It reads
`validation/user_data/recall-set-v2.json` from the unpacked folder and
compares with the previous run. (`validation/recall-eval/run.mjs` does the
same from the command line but needs a production service key, which this
repo's `.env` does not hold.) Live, read-only; needs the founder's go.

| Date | Commit | What changed | Answer found | In top 3 | Correctly empty | Notes |
|---|---|---|---|---|---|---|
| 2026-11-15 | 81d690e | baseline | 21/48 | 20/48 | 3/4 | By kind: definition 3/3, whole-list 1/1, cross-platform 10/16, older replies 6/19, own statements 1/9. Every older turn under 3,000 characters failed (14 of 14): time decay scores them near zero. Older turns that passed all had sections, which are not decayed. |
| 2026-11-15 | 1e926e8 | One judge over whole messages and sections; no time decay | 25/48 | 21/48 | 4/4 | 29 of 52. Fixed 6 (national-debt, echoes, model-surprise, own-fifa, own-not-mvp, none-recital), broke 1 (harvard-article: returns same-conversation turns, not the ones listed). Cause found for many remaining misses: the echo filter drops candidates that contain most of the question's words, which removes the best answers before the judge sees them. |
| 2026-11-15 | 77f517e | Echo filter skipped on the judged path; 10 whole messages shown to the judge | 37/48 | 35/48 | 4/4 | 41 of 52. Fixed 12 (possum-predators, possum-koala, euphorbia, nar-what, king-cobra, forbes-black, wifi-tkip, forbes-women, league-evil, dodge-charger, own-persistent-doc, own-discourse), broke 0. Still failing 11: nar-cyrus, nar-jericho, harvard-article, cryptomator, hyde-rrf, isaribi, de-chirico, own-memory-ext, own-beta-timeline, own-year-one, own-la. |
| 2026-11-15 | cffb0b3 | Recall attempts kept from the judge | 40/48 | 38/48 | 4/4 | 44 of 52. Fixed 3 (harvard-article; cryptomator and hyde-rrf through the widened answers), broke 0. Still failing 8: nar-cyrus (an earlier asking with typos slipped the detector), nar-jericho (a pasted Claude Code test log returned), isaribi, de-chirico, own-memory-ext, own-beta-timeline, own-year-one, own-la. Cause for most: the right message was never a candidate; the meaning search supplied 2 whole messages for several of these. |
| 2026-11-15 | 7becc62 | Keyword lane, first version | 40/48 | 37/48 | 4/4 | 44 of 52, but not a fair test: the keyword search timed out (4 s) on 27 of 52 questions, including most of the failing ones. Fixed 1 (nar-cyrus), broke 1 (model-surprise: returned 2 results, expected one not among them; cause not yet traced). Cause of the timeouts measured: a common word costs 1.7 s to read and each word was read twice. Second version (`20261115030000`) reads each word once and drops words found in more than 200 messages. nar-jericho expected answers widened afterwards: the reply with the "Jericho March" section also answers it. |
| 2026-11-15 | f51eac5 | Keyword lane, fast version; typo-tolerant recall check | 42/48 | 39/48 | 4/4 | 46 of 52. Keyword timeouts 4 of 52 (the first four of the run), was 27. Fixed 3 (own-la through the keyword lane, nar-jericho through the widened answer, model-surprise back), broke 1 (dodge-charger: the right message was judged relevant but was sixth, and five whole messages are returned at most; it was fifth before). Still failing 6: isaribi and de-chirico (right message not shown: equal keyword scores were ordered newest-first), dodge-charger, own-memory-ext (paraphrase), own-beta-timeline, own-year-one (no rare words). Third version of the function orders ties by how much of the message is about the words. isaribi expected answers widened afterwards to the stored copies of the same reply. |
| 2026-11-15 | (SQL only, `20261115040000`) | Keyword ties ordered by how much of the message is about the words | 44/48 | 42/48 | 4/4 | 48 of 52. Keyword timeouts 1 of 52. Fixed 2 (isaribi, dodge-charger), broke 0. Still failing 4: de-chirico (the listed message was shown and not chosen: it is a 382-character damaged fragment; the judge chose fuller messages about the same painting, so the expected answers were widened afterwards), own-memory-ext (paraphrase), own-beta-timeline (right message not a candidate), own-year-one (no rare words; now returns two unrelated sections where it returned nothing before). |
| 2026-11-15 | d7e2a33 | Wider pool: 100 rows, floor 0.4, index reads 200 | 45/48 | 39/48 | 4/4 | 49 of 52, but the one new pass (de-chirico) comes from the widened expected answers, not this change. Fixed 0, broke 0. Correct answers ranked lower on several (five-truths 3 to 7, own-fifa 1 to 4, cryptomator 2 to 4); part of that may be the judge's run-to-run variation, which one run cannot separate. Searches 5 to 7 s on the last four questions; keyword timeouts 7 (was 1). Withdrawn: `JUDGE_POOL` back to 50 / 0.5 and `20261115060000` resets the index setting. Still failing 3, all own statements (own-memory-ext, own-beta-timeline, own-year-one): each had 10 whole messages shown, none the right one. |
| 2026-11-15 | 7b14d77 | Wider pool withdrawn | 44/48 | 39/48 | 4/4 | 48 of 52. Broke 1 against the run before (isaribi returned nothing: the keyword search timed out on it). Top-3 count is the same as with the wider pool, so the rank drops blamed on the pool were mostly the judge's run-to-run variation plus de-chirico passing at rank 5 or 6; the pool is still withdrawn because it fixed nothing. Keyword timeouts 6, so they were not caused by the pool either. Real cause confirmed with EXPLAIN: a reused connection switches the function to a generic plan that reads every message; `20261115070000` forces a plan per call. |
| 2026-11-15 | a39d874 (SQL only) | Keyword search planned per call | 45/48 | 40/48 | 4/4 | 49 of 52. Keyword timeouts 0 of 52 (were 1 to 7 per run). Fixed 1 (isaribi back), broke 0. Still failing 3, all own statements: own-memory-ext, own-beta-timeline, own-year-one (which returns two unrelated sections). Answers found but below third: cryptomator, hyde-rrf, de-chirico, five-truths, own-not-mvp. Next: run the set twice unchanged to measure the judge's variation, then phase 4. |
| 2026-11-15 | a39d874 | Repeat, nothing changed | 45/48 | 41/48 | 4/4 | 49 of 52, same three failing. Measures the judge's variation between identical runs: the pass count did not move; the top-3 count moved by one (40 to 41); four questions changed rank by one to two places (five-truths 5 to 3, dodge-charger 1 to 2, model-surprise 1 to 2, echoes 2 to 1); own-year-one returned nothing this time and two unrelated sections the time before. Reading: treat a change of one question in the top-3 count, or one or two rank places, as noise; a question that passes or fails is the signal. |
| 2026-11-28 | 2789fff | Baseline before the fact layer; set grown to 74 questions (60 run, 14 held back until the fact layer is built) | 49/55 | 46/55 | 5/5 | 54 of 60. The earlier 52 questions: 49, the same three failing. The 8 new ones: 5 pass; failing own-moat, own-effort-level (nothing returned), own-gdp. Own statements in the building half: 10 of 16. own-moat and own-gdp returned other messages of the founder's on the same subject, not the one listed; whether those also count is for the founder to say. Held-back half (12 own statements, 2 never-said) not run. |
| 2026-11-30 | db44e5f | Fact layer part A: a fact lane in search (6 messages found through facts written out of the founder's own messages), backlog read | 53/55 | 47/55 | 5/5 | 58 of 60. Fixed: own-beta-timeline, own-year-one, own-moat, own-effort-level, own-gdp. Own statements 15 of 16; own-memory-ext still fails. The first run after the backlog was 57 of 60 with two questions newly failing, neither from the fact lane: nar-jericho (165 ChatGPT page-copy fragments stored that day, because the conversation poller had failed since 2026-11-16, filled the keyword lane; hidden) and national-debt (the whole-message index no longer reached the expected reply; an exact search ranked it 6th where the index's 40 rows left it out; fixed by rebuilding the index). The backlog had rewritten 3,932 rows to mark them read shortly before; not proven to be the cause. thai-ai-jobs failed once in the full run on a database API timeout (the extension fell back to local results) and passed twice on repeat; counted as a pass. Below third place: hyde-rrf 8, de-chirico 5, own-moat 5, five-truths 4, own-discourse 4, own-not-mvp 4. Held-back half not run. |
| 2026-11-30 | db44e5f | Same code, all 74 questions: the held-back half run for the first time | 63/67 | 55/67 | 6/7 | 69 of 74. Held-back half: 10 of 14 (own statements 9 of 12, never-said 1 of 2). Failing there: own-not-government, own-laptop-rig, own-hook-bodyguard, and none-kayak (one message returned where none should be). Building half: 59 of 60, own-memory-ext still failing. Nine questions failed in the run itself because the embedding host timed out for about three minutes and the backup host is dead (searches returned an error and the extension fell back to local results); all nine passed on repeat and are counted from the repeat. Below third place: hyde-rrf 7, de-chirico 5, own-not-mvp 5, own-moat 5, five-truths 4, own-discourse 4, own-crypto-loans 4, own-model-merge 4. The held-back half is now seen: new unseen questions are needed before the next change is judged on unseen data. |
| 2026-12-01 | fc081bd | Data fix, no code: an old "deflection" mark (meant for assistant replies that dodge) cleared from 112 of the founder's own messages, which every search lane left out | n/a | n/a | n/a | Only the two questions it was meant to fix were run: own-not-government now rank 1, own-laptop-rig rank 3. A full run is still owed. 348 assistant replies carry the same wording-based mark and stay hidden until the set can judge that change. The other three failures: own-memory-ext asks how something was *first* described and loses to later descriptions (part B); own-hook-bodyguard returned the founder's other comparison for the same thing (question to be settled by the founder); none-kayak kept a synthetic test message stored as memory (cleanup). |
| 2026-12-02 | 0595dfc | Baseline before part B. Set grown to 97: 23 time-dependent questions added (first / latest / changed / tied to a date, 2 never-said; reviewed by the founder against the stored messages), 11 of them held back; the 14 earlier held-back questions are seen and now run by default (86 run). own-memory-ext corrected to expect the earliest description by real date (2025-09-02) | 73/78 | 63/78 | 7/8 | 80 of 86. The earlier 74: 72, failing own-hook-bodyguard and none-kayak (both known: an ambiguous question and a synthetic test message). own-memory-ext passes at rank 4 with its corrected answer. Time questions in the building half: 7 of 11, failing time-price-first, time-three-tiers-nov, time-chatgpt-worth-latest, time-embedding-nov. Run with stored dates still shown to the judge (true dates written, d73f597, not yet deployed). Below third place: hyde-rrf 6, de-chirico 5, model-surprise 5, own-moat 5, own-memory-ext 4, own-model-merge 4, own-new-drive 4, own-crypto-loans 4, time-pop-os-first 4, time-juicing-changed 4. |
| 2026-12-02 | b7845aa | True dates: the judge, the results and the facts are dated by when a message was said (start_timestamp), not when it was stored; the 10,112 stored facts re-dated (0 still late) | 73/78 | 61/78 | 7/8 | 80 of 86, the same total. No time question gained, the two tied to a month included: the right message does not reach the judge, so showing the right date is not enough. none-kayak passed and none-perplexity-cancel failed in the full run; repeated three more times, each passed in 2 of 4 runs with the same candidates shown, so both are the judge wavering (temperature is already 0), not a measured effect of the dates. Kept: the dates are now correct. Rank moves in both directions within the usual variation. |
| 2026-12-02 | f47c46f | Part B, time search: a question with "first", "latest" or a named month or year draws on the 100 closest facts, counts copies once, picks by date and shows those messages to the judge first; the judge is told to use the dates. A judge rule against "a different named thing" was tried in two wordings and removed: none-perplexity-cancel passed 8 of 8 with it, but model-surprise, stable before, failed at least 4 of 8; with the rule out it passed 8 of 8 | 75/78 | 63/78 | 7/8 | 82 of 86 (was 80). Both questions the time search was built for now pass: time-price-first (rank 3) and time-three-tiers-nov (rank 1). own-hook-bodyguard passes because the founder accepted the second comparison as an answer (set change, not a search change). Failing: dodge-charger (the judge chose 10 passages and the expected one fell outside the 5 returned), time-juicing-changed (the judge passed over both juicing facts), time-chatgpt-worth-latest (the time search put a newer, off-subject message first; the subject margin of 0.1 is untuned), none-kayak (synthetic test message). The first two have no time in the question, so the time search did not run for them; not yet repeated. |
| 2026-12-02 | aa92518 | Time search: subject margin 0.10 -> 0.05 (tried on the 11 time questions, twice, then put back) | n/a | n/a | n/a | Broke time-price-first in 2 runs of 2 (the first statement fell outside the margin). time-chatgpt-worth-latest still failed: the off-subject message was dropped and another took first place. Margin back at 0.10. Conclusion: a similarity cutoff does not decide "on the subject" well; the candidate fix is a subject key on facts that have a single current value (to discuss with the founder before building). Seen but not explained: time-juicing-changed, which has no time word, was shown a different candidate list in these two runs and failed both. |
| 2026-12-02 | 4c33983 | Held-back time questions, run once (11 questions never tuned against; time search at margin 0.10) | 8/10 | n/a | 1/1 | 9 of 11. Failing: time-price-latest (nothing returned) and time-memory-ext-first (expected message not among those returned). Not investigated further and not tuned against. |
| 2026-12-02 | 35ca3b4 | Index limit (hnsw.ef_search) 40 -> 200 for the whole-message and section searches, pool and floor unchanged. Reason: the same question was shown 7 messages over the floor in ten runs and 22 or 23 in five that day, with an identical embedding each time (checked); an exact count finds 23, so the default limit misses the closest messages | 74/78 | n/a | 7/8 | On the smallest database size (0.5 GB) searches took 9 to 24 s, about 4 s before; four questions scored nothing because the extension stopped waiting. Where the search did answer: time-chatgpt-worth-latest passed at rank 2 and time-juicing-changed passed; national-debt fell from rank 1 to 5. The database has 224 MB shared memory against about 476 MB of vector indexes. The undo was written but never run; see the next row. |
| 2026-12-02 | 35ca3b4 | Same index limit of 200, database compute moved from Nano (0.5 GB) to Medium (4 GB) by the founder; no code change | 77/78 | 66/78 | 7/8 | 84 of 86, the best so far (82 before). Search time back to normal: median 3.5 s, 9 in 10 under 7.4 s, slowest 11 s. Failing: time-chatgpt-worth-latest (subject, see the ontology note) and none-kayak (synthetic test message). Kept: the limit stays at 200 on Medium. Founder decision 2026-12-02: stay on Medium (about $60 a month); Small (2 GB) was not tested. One run; the candidate lists have not yet been checked for run-to-run stability. |
| 2026-12-02 | e7b7cc9 | Data, no code: 57 short ChatGPT test conversations from October and November 2025 hidden from search (321 messages newly hidden; reviewed and confirmed as test chatter by the founder; reversible, each row marked) | 77/78 | 68/78 | 8/8 | 85 of 86, the best so far (84 before). none-kayak now passes: the synthetic "trip last summer" message is gone from the candidates. time-juicing-changed moved to rank 1. Only time-chatgpt-worth-latest fails (subject; see the ontology note in Phase 4). One run. Not covered: test chatter on Claude or Gemini, and longer test conversations. |

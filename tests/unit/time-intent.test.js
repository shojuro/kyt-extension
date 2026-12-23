/**
 * Questions whose answer depends on when something was said
 * (supabase/functions/_shared/time-intent.ts).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { timeIntent, selectTimedTurns, addSubjectTurns, SUBJECT_MARGIN, JUDGE_TIME_PASSAGES, JUDGE_SUBJECT_PASSAGES, JUDGE_SUBJECT_LABEL_PASSAGES } from '../../supabase/functions/_shared/time-intent.ts';

const utc = (y, m, d) => Date.UTC(y, m - 1, d);

describe('timeIntent', () => {
    it('reads first and latest', () => {
        expect(timeIntent('What paid-tier price did I first set out in my plan?')).toEqual({ order: 'first', from: null, to: null });
        expect(timeIntent('What is the earliest description I gave of the idea?').order).toBe('first');
        expect(timeIntent('How much did I most recently say I pay for Claude?').order).toBe('latest');
        expect(timeIntent('What is the latest thing I said about my Windows computer?').order).toBe('latest');
        expect(timeIntent('What did I last say about paying for ChatGPT?').order).toBe('latest');
    });

    it('reads a month, a part of a month, and a year', () => {
        expect(timeIntent('What were my three pricing tiers in early November 2025?')).toEqual({ order: null, from: utc(2025, 11, 1), to: utc(2025, 11, 13) });
        expect(timeIntent('Which model was I using at the end of December 2025?')).toEqual({ order: null, from: utc(2025, 12, 19), to: utc(2026, 1, 1) });
        expect(timeIntent('What happened to my install in January 2026?')).toEqual({ order: null, from: utc(2026, 1, 1), to: utc(2026, 2, 1) });
        expect(timeIntent('In March 2023, what plan did I ask for?')).toEqual({ order: null, from: utc(2023, 3, 1), to: utc(2023, 4, 1) });
        expect(timeIntent('How did I describe my skills back in 2023?')).toEqual({ order: null, from: utc(2023, 1, 1), to: utc(2024, 1, 1) });
        expect(timeIntent('In late Dec 2025, why did I wait?')).toMatchObject({ from: utc(2025, 12, 19) });
    });

    it('is null for a question with no time part', () => {
        expect(timeIntent('What did I call the stray dog?')).toBeNull();
        expect(timeIntent('Where did I say I went kayaking last summer?')).toBeNull();
        expect(timeIntent('What figure did you give me for 2026 revenue?')).toBeNull();
        expect(timeIntent('')).toBeNull();
        expect(timeIntent(null)).toBeNull();
    });
});

const fact = (turn, day, similarity, extra = {}) => ({
    id: `f-${turn}`, turn_id: turn, fact: `The user said thing ${turn}.`, similarity, said_at: new Date(utc(2025, 9, day)).toISOString(), ...extra,
});

describe('selectTimedTurns', () => {
    const pool = [fact('late', 25, 0.70), fact('early', 3, 0.64), fact('middle', 14, 0.66), fact('off-subject', 1, 0.52)];

    it('puts the earliest on-subject message first for "first", the newest for "latest"', () => {
        const first = selectTimedTurns(pool, { order: 'first', from: null, to: null });
        expect(first.map((t) => t.turn_id)).toEqual(['early', 'middle', 'late']);
        const latest = selectTimedTurns(pool, { order: 'latest', from: null, to: null });
        expect(latest.map((t) => t.turn_id)).toEqual(['late', 'middle', 'early']);
        expect(0.70 - 0.52).toBeGreaterThan(SUBJECT_MARGIN); // why "off-subject" is left out
    });

    it('keeps only the period asked about, closest by meaning first', () => {
        const out = selectTimedTurns(pool, { order: null, from: utc(2025, 9, 10), to: utc(2025, 9, 30) });
        expect(out.map((t) => t.turn_id)).toEqual(['late', 'middle']);
        expect(selectTimedTurns(pool, { order: null, from: utc(2024, 1, 1), to: utc(2024, 2, 1) })).toEqual([]);
    });

    it('counts a message and its re-imported copy once, dated by the earliest', () => {
        const copies = [
            fact('original', 3, 0.66, { content_key: 'same' }),
            fact('copy', 28, 0.69, { content_key: 'same' }),
            fact('other', 20, 0.68, { content_key: 'different' }),
        ];
        const latest = selectTimedTurns(copies, { order: 'latest', from: null, to: null });
        expect(latest.map((t) => t.turn_id)).toEqual(['other', 'original']);
        expect(latest[1].similarity).toBe(0.69);
    });

    it('returns one entry per message, respects the limit, and nothing without an intent', () => {
        const two = [fact('A', 3, 0.7), { ...fact('A', 3, 0.65), id: 'f2' }];
        expect(selectTimedTurns(two, { order: 'first', from: null, to: null })).toHaveLength(1);
        const many = Array.from({ length: 12 }, (_, i) => fact(`T${i}`, i + 1, 0.7));
        expect(selectTimedTurns(many, { order: 'first', from: null, to: null })).toHaveLength(JUDGE_TIME_PASSAGES);
        expect(selectTimedTurns(pool, null)).toEqual([]);
        expect(selectTimedTurns([{ turn_id: 'x', fact: 'The user said x.', said_at: 'not a date' }], { order: 'first', from: null, to: null })).toEqual([]);
    });

    describe('with labelled facts', () => {
        const any = { order: 'latest', from: null, to: null };
        const lab = (subjects, source = 'own', kind = 'current') => ({ labels: { subjects, kind, source } });
        const question = 'What did I last say about paying for Notion?';

        it('leaves out a newer fact that is not about the subject the question names', () => {
            const labelled = [
                fact('answer', 5, 0.70, lab(['Notion'])),
                fact('unnamed', 20, 0.68, lab([])),
                fact('other-thing', 22, 0.69, lab(['Obsidian'])),
            ];
            expect(selectTimedTurns(labelled, any, undefined, { question }).map((t) => t.turn_id)).toEqual(['answer']);
            // without the question nothing is known about the subject: as before
            expect(selectTimedTurns(labelled, any).map((t) => t.turn_id)).toEqual(['other-thing', 'unnamed', 'answer']);
        });

        it('leaves out what someone else said when the user said something themselves', () => {
            const labelled = [
                fact('own', 5, 0.70, lab(['Notion'])),
                fact('transcript', 20, 0.69, lab(['Notion'], 'quoted')),
            ];
            expect(selectTimedTurns(labelled, any, undefined, { question }).map((t) => t.turn_id)).toEqual(['own']);
            const period = { order: null, from: utc(2025, 9, 1), to: utc(2025, 9, 30) };
            expect(selectTimedTurns(labelled, period, undefined, { question }).map((t) => t.turn_id)).toEqual(['own']);
        });

        it('keeps unlabelled facts, and a longer form of the name', () => {
            const mixed = [
                fact('answer', 5, 0.70, lab(['Notion AI'])),
                fact('not-labelled-yet', 20, 0.68),
                fact('unknown-labels', 21, 0.68, { labels: {} }),
            ];
            expect(selectTimedTurns(mixed, any, undefined, { question }).map((t) => t.turn_id)).toEqual(['unknown-labels', 'not-labelled-yet', 'answer']);
        });

        it('keeps a fact that names the subject in its own text though its label does not', () => {
            const missed = [
                { ...fact('named-in-text', 20, 0.69, lab([])), fact: 'The user stopped paying for Notion.' },
                fact('answer', 5, 0.70, lab(['Notion'])),
                fact('unnamed', 22, 0.68, lab([])),
            ];
            expect(selectTimedTurns(missed, any, undefined, { question }).map((t) => t.turn_id)).toEqual(['named-in-text', 'answer']);
        });

        it('falls back to all the facts when a label would leave nothing', () => {
            const onlyQuoted = [fact('a', 5, 0.70, lab(['Notion'], 'quoted')), fact('b', 9, 0.69, lab(['Notion'], 'quoted'))];
            expect(selectTimedTurns(onlyQuoted, any, undefined, { question }).map((t) => t.turn_id)).toEqual(['b', 'a']);
            // the question names nothing any fact is labelled with: the similarity margin decides, as before
            const unnamed = [fact('a', 5, 0.70, lab(['Obsidian'])), fact('b', 9, 0.69, lab([]))];
            expect(selectTimedTurns(unnamed, any, undefined, { question: 'What did I last say about pricing?' }).map((t) => t.turn_id)).toEqual(['b', 'a']);
        });

        it('judges each fact of a message by its own labels', () => {
            const oneMessage = [
                fact('M', 20, 0.72, lab(['Obsidian'])),
                { ...fact('M', 20, 0.66, lab(['Notion'])), id: 'f2', fact: 'The user pays for Notion.' },
                fact('N', 5, 0.70, lab(['Notion'])),
            ];
            const out = selectTimedTurns(oneMessage, any, undefined, { question });
            expect(out.map((t) => t.turn_id)).toEqual(['M', 'N']);
            expect(out[0].fact).toBe('The user pays for Notion.');
        });
    });
});

// Recall set, 2026-12-03: "What did I first say I would use RunPod for?" The
// first RunPod message was the 536th closest fact, outside the pool of 100,
// and was the earliest of 13 messages labelled RunPod.
describe('addSubjectTurns: messages on a named subject, found by label and time', () => {
    const first = { order: 'first', from: null, to: null };
    const latest = { order: 'latest', from: null, to: null };
    const picked = selectTimedTurns([fact('late', 25, 0.70), fact('middle', 14, 0.66)], first);
    const onSubject = [fact('earliest', 1, 0), fact('second', 2, 0), fact('middle', 14, 0), fact('late', 25, 0), fact('newest', 28, 0)];

    it('adds the earliest ones for "first" and shows everything in time order', () => {
        const out = addSubjectTurns(picked, onSubject, first, 2);
        expect(out.map((t) => t.turn_id)).toEqual(['earliest', 'second', 'middle', 'late']);
        // With room for more, the next one in time is added too.
        expect(addSubjectTurns(picked, onSubject, first, 3).map((t) => t.turn_id)).toEqual(['earliest', 'second', 'middle', 'late', 'newest']);
    });

    it('adds the newest ones for "latest", newest first', () => {
        const out = addSubjectTurns(selectTimedTurns([fact('late', 25, 0.70), fact('middle', 14, 0.66)], latest), onSubject, latest, 1);
        expect(out.map((t) => t.turn_id)).toEqual(['newest', 'late', 'middle']);
    });

    it('adds a limited number, and never one already picked', () => {
        const many = Array.from({ length: 10 }, (_, i) => fact(`m${i}`, i + 1, 0));
        const out = addSubjectTurns(picked, [...many, fact('late', 25, 0)], first);
        expect(out).toHaveLength(picked.length + JUDGE_SUBJECT_PASSAGES);
        expect(out.filter((t) => t.turn_id === 'late')).toHaveLength(1);
        expect(out.slice(0, JUDGE_SUBJECT_PASSAGES).map((t) => t.turn_id)).toEqual(['m0', 'm1', 'm2']);
    });

    it('counts a message and its copy once, leaves out quoted material, and keeps to a named period', () => {
        const facts = [
            fact('copy', 20, 0, { content_key: 'same' }),
            fact('original', 2, 0, { content_key: 'same' }),
            fact('pasted', 1, 0, { labels: { subjects: ['RunPod'], kind: 'lasting', source: 'quoted' } }),
            fact('own', 5, 0, { labels: { subjects: ['RunPod'], kind: 'current', source: 'own' } }),
        ];
        expect(addSubjectTurns([], facts, first).map((t) => t.turn_id)).toEqual(['original', 'own']);
        const inPeriod = addSubjectTurns([], facts, { order: 'first', from: utc(2025, 9, 4), to: utc(2025, 9, 10) });
        expect(inPeriod.map((t) => t.turn_id)).toEqual(['own']);
    });

    it('changes nothing without "first" or "latest", or without facts', () => {
        expect(addSubjectTurns(picked, onSubject, { order: null, from: utc(2025, 9, 1), to: utc(2025, 10, 1) })).toEqual(picked);
        expect(addSubjectTurns(picked, [], first)).toEqual(picked);
        expect(addSubjectTurns(picked, null, first)).toEqual(picked);
        expect(addSubjectTurns(picked, onSubject, null)).toEqual(picked);
    });
});

// 2026-12-09: by label and time alone, "most recently said about whether paying
// for ChatGPT is worth it" got the three newest ChatGPT messages on other matters
// (closeness 0.32 to 0.48) and the judge passed over both right ones.
describe('the subject search keeps the time search\'s closeness floor', () => {
    it('sends the question vector and the floor, and the database applies it', async () => {
        const { readFileSync } = await import('node:fs');
        const src = readFileSync('supabase/functions/search_memories/index.ts', 'utf8');
        const call = src.slice(src.indexOf('"memory_facts_on_subjects"'), src.indexOf('if (subjectError)'));
        expect(call).toMatch(/query_embedding:\s*queryEmbedding/);
        expect(call).toMatch(/match_threshold:\s*TIME_FACT_SIMILARITY/);
        const sql = readFileSync('supabase/migrations/20261209010000_memory_facts_on_subjects_floor.sql', 'utf8');
        expect(sql).toMatch(/1 - \(f\.embedding <=> query_embedding\) >= match_threshold/);
        expect(sql).toMatch(/drop function if exists public\.memory_facts_on_subjects\(uuid, text\[\], boolean, integer, uuid, integer\);/);
    });
});

describe('the earliest (or newest) messages on a subject by label alone, whatever their closeness (2026-12-10)', () => {
    // "What did I first ask about Hugging Face?": the right message is the
    // earliest one labelled Hugging Face, but its fact (a request for datasets
    // of conversations with children) is 0.37 close to the question, under the
    // 0.5 floor of the subject search, so it was never shown to the judge.
    const src = readFileSync('supabase/functions/search_memories/index.ts', 'utf8');

    it('a small fixed number, counted in the passages shown', async () => {
        const judge = await import('../../supabase/functions/_shared/section-judge.ts');
        expect(JUDGE_SUBJECT_LABEL_PASSAGES).toBe(2);
        expect(judge.JUDGE_MAX_PASSAGES).toBe(judge.JUDGE_TURN_PASSAGES + judge.JUDGE_KEYWORD_PASSAGES + judge.JUDGE_FACT_PASSAGES + judge.JUDGE_FACT_WORD_PASSAGES + JUDGE_TIME_PASSAGES + JUDGE_SUBJECT_PASSAGES + JUDGE_SUBJECT_LABEL_PASSAGES + judge.JUDGE_REPLY_PASSAGES + judge.JUDGE_SECTION_PASSAGES);
        expect(src).toContain('JUDGE_TIME_PASSAGES + JUDGE_SUBJECT_PASSAGES + JUDGE_SUBJECT_LABEL_PASSAGES');
    });

    it('added after the close ones: the earliest by label leads a "first" question, and only that many are added', () => {
        const at = (day) => new Date(Date.UTC(2025, 5, day)).toISOString();
        const f = (id, day, similarity) => ({ turn_id: id, fact: `fact ${id}`, similarity, said_at: at(day), labels: { source: 'own' } });
        const first = { order: 'first', from: null, to: null };
        const close = addSubjectTurns([], [f('close-a', 10, 0.7), f('close-b', 12, 0.68)], first);
        const out = addSubjectTurns(close, [f('far-earliest', 1, 0), f('far-second', 2, 0), f('far-third', 3, 0), f('close-a', 10, 0)], first, JUDGE_SUBJECT_LABEL_PASSAGES);
        expect(out.map((t) => t.turn_id)).toEqual(['far-earliest', 'far-second', 'close-a', 'close-b']);
        const latest = { order: 'latest', from: null, to: null };
        expect(addSubjectTurns(close, [f('far-new', 28, 0), f('far-newer', 29, 0), f('far-old', 1, 0)], latest, JUDGE_SUBJECT_LABEL_PASSAGES).map((t) => t.turn_id)).toEqual(['far-newer', 'far-new', 'close-b', 'close-a']);
    });

    it('the search asks for them without a question vector, at the same time as the close ones', () => {
        expect(src).toMatch(/subjectSearch\(true\), subjectSearch\(false\)/);
        expect(src).toMatch(/\.\.\.\(floored \? \{ query_embedding: queryEmbedding, match_threshold: TIME_FACT_SIMILARITY \} : \{\}\)/);
        expect(src).toContain('addSubjectTurns(picked, (byLabel ?? []) as PoolFact[], intent, JUDGE_SUBJECT_LABEL_PASSAGES)');
    });
});

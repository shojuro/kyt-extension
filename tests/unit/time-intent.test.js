/**
 * Questions whose answer depends on when something was said
 * (supabase/functions/_shared/time-intent.ts).
 */
import { describe, it, expect } from 'vitest';
import { timeIntent, selectTimedTurns, SUBJECT_MARGIN, JUDGE_TIME_PASSAGES } from '../../supabase/functions/_shared/time-intent.ts';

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
    const pool = [fact('late', 25, 0.70), fact('early', 3, 0.66), fact('middle', 14, 0.66), fact('off-subject', 1, 0.52)];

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
});

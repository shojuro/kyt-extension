/**
 * Facts written out of the user's own messages (supabase/functions/_shared/memory-facts.ts).
 */
import { describe, it, expect } from 'vitest';
import {
    buildFactPrompt,
    parseFactsReply,
    factTurnCandidates,
    factPassages,
    FACT_INPUT_CHARS,
    FACT_LANE,
    JUDGE_FACT_PASSAGES,
    MAX_FACTS_PER_TURN,
    MAX_FACT_CHARS,
} from '../../supabase/functions/_shared/memory-facts.ts';
import { buildJudgePrompt, JUDGE_MAX_PASSAGES, TURN_KIND } from '../../supabase/functions/_shared/section-judge.ts';

describe('buildFactPrompt', () => {
    it('gives the date and the message, cut to the input limit', () => {
        const prompt = buildFactPrompt('  I am a dev. I do not game.  ', '2025-12-10T08:00:00Z');
        expect(prompt).toBe('WRITTEN ON: 2025-12-10\n\nMESSAGE:\nI am a dev. I do not game.');
        expect(buildFactPrompt('x'.repeat(FACT_INPUT_CHARS + 500)).length).toBe('MESSAGE:\n'.length + FACT_INPUT_CHARS);
    });
});

describe('parseFactsReply', () => {
    it('keeps well-formed facts, drops repeats, odd items and over-long ones', () => {
        const facts = parseFactsReply({
            facts: [
                'The user is a developer and does not play games.',
                'the user is a developer,  and does not play games',
                'Too short',
                42,
                `The user ${'rambles '.repeat(60)}`,
                'The user plans to install Pop!_OS and stop using Windows.',
            ],
        });
        expect(facts).toEqual([
            'The user is a developer and does not play games.',
            'The user plans to install Pop!_OS and stop using Windows.',
        ]);
        expect(facts.every((f) => f.length <= MAX_FACT_CHARS)).toBe(true);
    });

    it('drops sentences that only report a question or request', () => {
        expect(parseFactsReply({ facts: [
            'The user asks what the cost would be of generating 30,000 dialogues.',
            'The user is asking which GPUs would be needed and what they would cost.',
            'The user wants to know how downloading a model works.',
            'The user currently uses Backblaze B2 together with Cloudflare.',
        ] })).toEqual(['The user currently uses Backblaze B2 together with Cloudflare.']);
    });

    it('caps the count and accepts an empty list', () => {
        const many = Array.from({ length: 12 }, (_, i) => `The user stated distinct thing number ${i} here.`);
        expect(parseFactsReply({ facts: many })).toHaveLength(MAX_FACTS_PER_TURN);
        expect(parseFactsReply({ facts: [] })).toEqual([]);
    });

    it('throws on a reply of the wrong shape', () => {
        expect(() => parseFactsReply({ items: [] })).toThrow(/facts/);
        expect(() => parseFactsReply(null)).toThrow(/facts/);
        expect(() => parseFactsReply({ facts: 'The user said something long enough.' })).toThrow(/facts/);
    });
});

const hit = (id, turn, similarity, fact = 'The user compares a country to a marathon.') => ({
    id, turn_id: turn, fact, similarity, content: `message ${turn}`, platform: 'gemini', speakers: ['user'], created_at: '2025-12-17T00:00:00Z',
});

describe('factTurnCandidates', () => {
    it('returns one candidate per message, the closest fact first', () => {
        const out = factTurnCandidates([hit('f1', 'A', 0.6, 'The user said the weaker thing.'), hit('f2', 'B', 0.7), hit('f3', 'A', 0.8, 'The user said the stronger thing.')]);
        expect(out.map((c) => c.id)).toEqual(['A', 'B']);
        expect(out[0]).toMatchObject({ fact: 'The user said the stronger thing.', vector_similarity: 0.8, content: 'message A' });
    });

    it('skips hits without a message or a fact', () => {
        expect(factTurnCandidates([{ id: 'f', turn_id: 'A', fact: 'The user said a thing.', content: '  ' }, { id: 'g', turn_id: 'B', fact: '', content: 'x' }, null])).toEqual([]);
        expect(factTurnCandidates(undefined)).toEqual([]);
    });
});

describe('factPassages', () => {
    const candidates = factTurnCandidates([hit('f1', 'A', 0.8), hit('f2', 'B', 0.7), hit('f3', 'C', 0.6)]);

    it('labels the message with the fact and leaves out messages already shown', () => {
        const passages = factPassages(candidates, ['B']);
        expect(passages.map((p) => p.id)).toEqual(['A', 'C']);
        expect(passages[0]).toMatchObject({ kind: TURN_KIND, lane: FACT_LANE, content: 'message A', heading: 'In short: The user compares a country to a marathon.' });
    });

    it('respects the limit', () => {
        const many = factTurnCandidates(Array.from({ length: 12 }, (_, i) => hit(`f${i}`, `T${i}`, 0.9 - i * 0.01)));
        expect(factPassages(many, [])).toHaveLength(JUDGE_FACT_PASSAGES);
        expect(factPassages(many, [], 2)).toHaveLength(2);
    });

    it('fits in the judge prompt with the fact visible', () => {
        const prompt = buildJudgePrompt('How did I explain how a country should work?', factPassages(candidates, []));
        expect(prompt).toContain('In short: The user compares a country to a marathon.');
        expect(prompt).toContain('message A');
        expect(JUDGE_MAX_PASSAGES).toBeGreaterThanOrEqual(30);
    });
});

/**
 * Labels on facts: subject, kind and source (supabase/functions/_shared/fact-labels.ts).
 */
import { describe, it, expect } from 'vitest';
import {
    buildLabelPrompt,
    parseLabelsReply,
    readLabels,
    subjectKey,
    subjectsNamedIn,
    isOnSubject,
    MAX_SUBJECTS,
} from '../../supabase/functions/_shared/fact-labels.ts';

const labels = (subjects, kind = 'current', source = 'own') => ({ subjects, kind, source });

describe('buildLabelPrompt', () => {
    it('gives the message, then the facts numbered from 1', () => {
        expect(buildLabelPrompt('  I moved to Lisbon.  ', ['The user moved  to Lisbon.', 'The user likes it.']))
            .toBe('MESSAGE:\nI moved to Lisbon.\n\nFACTS:\n1. The user moved to Lisbon.\n2. The user likes it.');
        expect(buildLabelPrompt('x'.repeat(50), ['The user said x.'], 10)).toContain(`MESSAGE:\n${'x'.repeat(10)}\n`);
    });
});

describe('parseLabelsReply', () => {
    it('returns one label set per fact, in fact order', () => {
        const out = parseLabelsReply({ labels: [
            { n: 2, subjects: ['Lisbon'], kind: 'current', source: 'own' },
            { n: 1, subjects: ['Notion', 'Obsidian'], kind: 'lasting', source: 'quoted' },
        ] }, 2);
        expect(out).toEqual([labels(['Notion', 'Obsidian'], 'lasting', 'quoted'), labels(['Lisbon'])]);
    });

    it('leaves a fact the reply skips as unknown, and ignores numbers outside the list and repeats', () => {
        const out = parseLabelsReply({ labels: [
            { n: 1, subjects: [], kind: 'lasting', source: 'own' },
            { n: 1, subjects: ['Later'], kind: 'current', source: 'own' },
            { n: 7, subjects: ['Nowhere'], kind: 'current', source: 'own' },
            'junk',
        ] }, 3);
        expect(out).toEqual([labels([], 'lasting'), null, null]);
    });

    it('keeps only agreed values and real names', () => {
        const [one] = parseLabelsReply({ labels: [{
            n: 1,
            subjects: ['  Pop!_OS ', 'pop os', 'AI', 'the user', 42, 'x'.repeat(80), 'Fedora', 'Arch', 'Mint'],
            kind: 'sometimes',
            source: 'me',
        }] }, 1);
        expect(one.subjects).toEqual(['Pop!_OS', 'Fedora', 'Arch']);
        expect(one.subjects.length).toBeLessThanOrEqual(MAX_SUBJECTS);
        expect(one.kind).toBeNull();
        expect(one.source).toBeNull();
    });

    it('throws on a reply of the wrong shape', () => {
        expect(() => parseLabelsReply({ facts: [] }, 1)).toThrow();
        expect(() => parseLabelsReply(null, 1)).toThrow();
    });
});

describe('readLabels', () => {
    it('reads stored labels and treats anything else as unknown', () => {
        expect(readLabels({ subjects: ['Lisbon'], kind: 'current', source: 'own' })).toEqual(labels(['Lisbon']));
        expect(readLabels({ subjects: [], kind: 'lasting', source: 'quoted', mood: 'new label, ignored here' })).toEqual(labels([], 'lasting', 'quoted'));
        expect(readLabels({})).toBeNull();
        expect(readLabels(null)).toBeNull();
        expect(readLabels('x')).toBeNull();
    });
});

describe('subjects named in a question', () => {
    const pool = [labels(['Notion']), labels(['Pop!_OS', 'System76']), labels(['Claude Max']), labels(['Claude']), labels([]), null, labels(['Go'])];

    it('compares names as lower-case words', () => {
        expect(subjectKey('Pop!_OS')).toBe('pop os');
        expect(subjectKey('  Chiang   Mai ')).toBe('chiang mai');
    });

    it('finds the subjects whose words appear whole in the question', () => {
        expect(subjectsNamedIn('What did I last say about Notion?', pool)).toEqual(['notion']);
        expect(subjectsNamedIn('When did I first plan to install Pop!_OS?', pool)).toEqual(['pop os']);
        expect(subjectsNamedIn('What do I pay for Claude Max now?', pool).sort()).toEqual(['claude', 'claude max']);
    });

    it('counts only what the question writes as a name', () => {
        const general = [labels(['memory extension']), labels(['Memory Extension']), labels(['Notion']), labels(['What'])];
        expect(subjectsNamedIn('What price did I first set for the memory extension?', general)).toEqual([]);
        expect(subjectsNamedIn('what did i last say about notion?', general)).toEqual([]);
        expect(subjectsNamedIn('Notion: what did I last say about it?', general)).toEqual([]);
        expect(subjectsNamedIn('NotebookLM or Notion, which did I pick last?', [labels(['NotebookLM']), labels(['Notion'])]).sort()).toEqual(['notebooklm', 'notion']);
        expect(subjectsNamedIn('What did I first say about n8n?', [labels(['n8n'])])).toEqual(['n8n']);
    });

    it('does not match part of a word, a short name, or a subject the question does not name', () => {
        expect(subjectsNamedIn('What notions did I have about pricing?', pool)).toEqual([]);
        expect(subjectsNamedIn('Where did I go last?', pool)).toEqual([]);
        expect(subjectsNamedIn('', pool)).toEqual([]);
    });
});

describe('isOnSubject', () => {
    it('keeps a fact about a named subject, in a longer or shorter form of the name', () => {
        expect(isOnSubject(labels(['Claude']), ['claude'])).toBe(true);
        expect(isOnSubject(labels(['Claude Max']), ['claude'])).toBe(true);
        expect(isOnSubject(labels(['Claude']), ['claude max'])).toBe(true);
        expect(isOnSubject(labels(['Gemini', 'Claude']), ['claude'])).toBe(true);
    });

    it('drops a labelled fact about something else or about nothing named', () => {
        expect(isOnSubject(labels(['Gemini']), ['claude'])).toBe(false);
        expect(isOnSubject(labels(['Claudette']), ['claude'])).toBe(false);
        expect(isOnSubject(labels([]), ['claude'])).toBe(false);
    });

    it('keeps a fact whose own text has the name, even when the label left it out', () => {
        expect(isOnSubject(labels([]), ['claude'], 'The user pays for Claude every month.')).toBe(true);
        expect(isOnSubject(labels(['Gemini']), ['pop os'], 'The user installed Pop!_OS.')).toBe(true);
        expect(isOnSubject(labels([]), ['claude'], 'The user pays for it every month.')).toBe(false);
    });

    it('keeps everything when the question names no subject, and keeps unlabelled facts', () => {
        expect(isOnSubject(labels(['Gemini']), [])).toBe(true);
        expect(isOnSubject(null, ['claude'])).toBe(true);
        expect(isOnSubject(undefined, ['claude'])).toBe(true);
    });
});

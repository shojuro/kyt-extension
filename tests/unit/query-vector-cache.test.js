/**
 * The stored embedding of a question (supabase/functions/_shared/query-vector-cache.ts).
 */
import { describe, it, expect } from 'vitest';
import {
    normalizeQuery,
    queryVectorKey,
    readStoredVector,
    queryVector,
    QUERY_VECTOR_DIMENSIONS,
    QUERY_VECTOR_MAX_CHARS,
} from '../../supabase/functions/_shared/query-vector-cache.ts';

const MODEL = 'model-a';
const vec = (first = 0.5) => [first, ...Array(QUERY_VECTOR_DIMENSIONS - 1).fill(0.25)];

function memoryStore() {
    const rows = new Map();
    const calls = { get: 0, put: 0 };
    return {
        rows,
        calls,
        get: async (userId, key) => { calls.get++; return rows.get(`${userId}:${key}`) ?? null; },
        put: async (userId, key, vector) => { calls.put++; rows.set(`${userId}:${key}`, JSON.stringify(vector)); },
    };
}

function embedder(...vectors) {
    let n = 0;
    const embed = async () => vectors[Math.min(n++, vectors.length - 1)];
    return { embed, count: () => n };
}

describe('queryVectorKey', () => {
    it('is the same for the same question and model, whatever the spacing', async () => {
        expect(normalizeQuery('  What did  I\n say? ')).toBe('What did I say?');
        const a = await queryVectorKey('What did I say?', MODEL);
        expect(a).toMatch(/^[0-9a-f]{64}$/);
        expect(await queryVectorKey('  What did  I\n say? ', MODEL)).toBe(a);
    });

    it('differs for another question, another case, or another model', async () => {
        const a = await queryVectorKey('What did I say?', MODEL);
        expect(await queryVectorKey('What did I say', MODEL)).not.toBe(a);
        expect(await queryVectorKey('what did i say?', MODEL)).not.toBe(a);
        expect(await queryVectorKey('What did I say?', 'model-b')).not.toBe(a);
    });

    it('does not contain the question', async () => {
        expect(await queryVectorKey('secret', MODEL)).not.toContain('secret');
    });
});

describe('readStoredVector', () => {
    it('reads a whole vector from text or a list', () => {
        expect(readStoredVector(JSON.stringify(vec()))).toEqual(vec());
        expect(readStoredVector(vec())).toEqual(vec());
    });

    it('refuses anything else', () => {
        expect(readStoredVector(null)).toBeNull();
        expect(readStoredVector('not json')).toBeNull();
        expect(readStoredVector([1, 2, 3])).toBeNull();
        expect(readStoredVector(vec(NaN))).toBeNull();
        expect(readStoredVector(['x', ...vec().slice(1)])).toBeNull();
    });
});

describe('queryVector', () => {
    it('embeds once, then gives the stored vector for the same question', async () => {
        const store = memoryStore();
        const e = embedder(vec(0.5), vec(0.9));
        const first = await queryVector(store, 'u1', 'What did I say?', MODEL, e.embed);
        const second = await queryVector(store, 'u1', ' What did I  say? ', MODEL, e.embed);
        expect(first).toEqual({ vector: vec(0.5), source: 'new' });
        expect(second).toEqual({ vector: vec(0.5), source: 'stored' });
        expect(e.count()).toBe(1);
    });

    it('keeps users, questions and models apart', async () => {
        const store = memoryStore();
        const e = embedder(vec(0.1), vec(0.2), vec(0.3), vec(0.4));
        await queryVector(store, 'u1', 'q', MODEL, e.embed);
        expect((await queryVector(store, 'u2', 'q', MODEL, e.embed)).source).toBe('new');
        expect((await queryVector(store, 'u1', 'other', MODEL, e.embed)).source).toBe('new');
        expect((await queryVector(store, 'u1', 'q', 'model-b', e.embed)).source).toBe('new');
        expect(store.rows.size).toBe(4);
    });

    it('embeds as before when the store fails to read or to write', async () => {
        const e = embedder(vec(0.5));
        const noRead = { get: async () => { throw new Error('down'); }, put: async () => {} };
        expect(await queryVector(noRead, 'u1', 'q', MODEL, e.embed)).toEqual({ vector: vec(0.5), source: 'new' });
        const noWrite = { get: async () => null, put: async () => { throw new Error('down'); } };
        expect(await queryVector(noWrite, 'u1', 'q', MODEL, e.embed)).toEqual({ vector: vec(0.5), source: 'new' });
        expect(await queryVector(null, 'u1', 'q', MODEL, e.embed)).toEqual({ vector: vec(0.5), source: 'new' });
    });

    it('ignores a stored value that is not a whole vector, and replaces it', async () => {
        const store = memoryStore();
        store.rows.set(`u1:${await queryVectorKey('q', MODEL)}`, '[1,2,3]');
        const e = embedder(vec(0.7));
        expect(await queryVector(store, 'u1', 'q', MODEL, e.embed)).toEqual({ vector: vec(0.7), source: 'new' });
        expect((await queryVector(store, 'u1', 'q', MODEL, e.embed)).source).toBe('stored');
    });

    it('does not store a bad embedding, an empty question, or pasted text', async () => {
        const store = memoryStore();
        await queryVector(store, 'u1', 'q', MODEL, async () => [1, 2, 3]);
        await queryVector(store, 'u1', '   ', MODEL, async () => vec());
        await queryVector(store, 'u1', 'x'.repeat(QUERY_VECTOR_MAX_CHARS + 1), MODEL, async () => vec());
        await queryVector(store, '', 'q2', MODEL, async () => vec());
        expect(store.rows.size).toBe(0);
    });
});

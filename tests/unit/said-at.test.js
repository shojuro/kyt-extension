/**
 * The time a message was said, not the time it was stored
 * (supabase/functions/_shared/said-at.ts).
 */
import { describe, it, expect } from 'vitest';
import { saidAtIso, saidAtByTurn, turnIdOf, withSaidAt } from '../../supabase/functions/_shared/said-at.ts';

const NOW = Date.UTC(2026, 11, 1);
const SAID = Date.UTC(2025, 8, 25, 10, 30);

describe('saidAtIso', () => {
    it('turns milliseconds into an ISO time, as a number or a string', () => {
        expect(saidAtIso(SAID, null, NOW)).toBe('2025-09-25T10:30:00.000Z');
        expect(saidAtIso(String(SAID), null, NOW)).toBe('2025-09-25T10:30:00.000Z');
    });

    it('falls back when the value is missing or not a believable time', () => {
        expect(saidAtIso(null, '2025-11-29T00:00:00Z', NOW)).toBe('2025-11-29T00:00:00Z');
        expect(saidAtIso('soon', 'x', NOW)).toBe('x');
        expect(saidAtIso(Date.UTC(2019, 0, 1), 'x', NOW)).toBe('x');
        expect(saidAtIso(NOW + 3 * 24 * 60 * 60 * 1000, 'x', NOW)).toBe('x');
        expect(saidAtIso(1756652673, 'x', NOW)).toBe('x'); // seconds, not milliseconds
    });
});

describe('saidAtByTurn', () => {
    it('keeps only rows with a believable time', () => {
        const map = saidAtByTurn([{ id: 'A', start_timestamp: SAID }, { id: 'B', start_timestamp: 5 }, { start_timestamp: SAID }, null], NOW);
        expect([...map.entries()]).toEqual([['A', '2025-09-25T10:30:00.000Z']]);
        expect(saidAtByTurn(undefined).size).toBe(0);
    });
});

describe('withSaidAt', () => {
    const map = saidAtByTurn([{ id: 'A', start_timestamp: SAID }], NOW);

    it('replaces the stored date and keeps it as stored_at', () => {
        const [turn, other] = withSaidAt([{ id: 'A', created_at: '2025-11-29T08:00:00Z', content: 'x' }, { id: 'Z', created_at: '2026-01-01T00:00:00Z' }], map);
        expect(turn).toEqual({ id: 'A', created_at: '2025-09-25T10:30:00.000Z', stored_at: '2025-11-29T08:00:00Z', content: 'x' });
        expect(other).toEqual({ id: 'Z', created_at: '2026-01-01T00:00:00Z' });
    });

    it('dates a section by the message it belongs to, and never changes its input', () => {
        const section = { id: 'section-1', turn_id: 'A', created_at: '2025-11-29T08:00:00Z' };
        const [out] = withSaidAt([section], map);
        expect(out.created_at).toBe('2025-09-25T10:30:00.000Z');
        expect(section.created_at).toBe('2025-11-29T08:00:00Z');
        expect(turnIdOf(section)).toBe('A');
        expect(turnIdOf({ id: 'B' })).toBe('B');
        expect(turnIdOf(null)).toBeNull();
        expect(withSaidAt(undefined, map)).toEqual([]);
    });
});

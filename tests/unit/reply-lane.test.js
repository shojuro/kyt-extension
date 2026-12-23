/**
 * Reply lane for the judge (supabase/functions/_shared/reply-lane.ts).
 * Regression for batch 3 of the recall set, 2026-12-23: "How did you explain
 * standard error to me?" never showed the judge the reply. The reply is a
 * table of I/O streams, 0.22 close to the question; the user's own
 * 'What is "stderr"?' was the second closest message of all, and the reply
 * is the next message in that conversation.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  shortPrompts, replyTurnCandidates, replyPassages,
  REPLY_LANE, SHORT_PROMPT_CHARS, REPLY_PROMPTS, MAX_REPLY_GAP_MS,
} from '../../supabase/functions/_shared/reply-lane.ts';
import {
  JUDGE_REPLY_PASSAGES, JUDGE_MAX_PASSAGES, JUDGE_TURN_PASSAGES, JUDGE_KEYWORD_PASSAGES, JUDGE_FACT_PASSAGES, JUDGE_FACT_WORD_PASSAGES,
  JUDGE_TIME_PASSAGES, JUDGE_SUBJECT_PASSAGES, JUDGE_SUBJECT_LABEL_PASSAGES, JUDGE_SECTION_PASSAGES,
  TURN_KIND, buildJudgePrompt, judgedTurnResults,
} from '../../supabase/functions/_shared/section-judge.ts';

const turn = (id, content, sim, speakers = ['user']) => ({ id, content, speakers, vector_similarity: sim, platform: 'claude', created_at: '2025-12-05T20:33:44Z' });

describe('shortPrompts', () => {
  it("keeps the user's own short messages, closest first", () => {
    const out = shortPrompts([
      turn('long', 'x'.repeat(SHORT_PROMPT_CHARS), 0.9),
      turn('stderr', 'What is "stderr"?', 0.654),
      turn('explain', 'Explain', 0.66),
      turn('reply', 'Standard error is one of three streams.', 0.7, ['assistant']),
      turn('both', 'User: hi Assistant: hello', 0.8, ['user', 'assistant']),
    ]);
    expect(out.map((p) => p.id)).toEqual(['explain', 'stderr']);
    expect(out[1]).toEqual({ id: 'stderr', content: 'What is "stderr"?', vector_similarity: 0.654 });
  });

  it('leaves out an earlier attempt to recall the same thing', () => {
    const out = shortPrompts([
      turn('attempt', 'What did you tell me about standard error?', 0.9),
      turn('stderr', 'What is "stderr"?', 0.654),
    ], 'How did you explain standard error to me?');
    expect(out.map((p) => p.id)).toEqual(['stderr']);
  });

  it('caps the count and survives bad input', () => {
    const many = Array.from({ length: 12 }, (_, i) => turn(`q${i}`, `question ${i}?`, 0.9 - i / 100));
    expect(shortPrompts(many)).toHaveLength(REPLY_PROMPTS);
    expect(shortPrompts(many)[0].id).toBe('q0');
    expect(shortPrompts(null)).toEqual([]);
    expect(shortPrompts([null, { id: 3 }, turn('empty', '   ', 0.9)])).toEqual([]);
  });
});

describe('replyTurnCandidates', () => {
  const prompts = [{ id: 'q1', content: 'What is "stderr"?', vector_similarity: 0.654 }, { id: 'q2', content: 'Explain', vector_similarity: 0.66 }];
  const row = (question_id, id, content) => ({ question_id, id, content, platform: 'claude', speakers: ['assistant'], created_at: '2025-12-05T20:33:54Z' });

  it("shapes each reply as a candidate carrying the question and its closeness", () => {
    const out = replyTurnCandidates([row('q1', 'r1', 'Standard error is one of three streams.')], prompts);
    expect(out).toEqual([{
      id: 'r1', content: 'Standard error is one of three streams.', platform: 'claude', speakers: ['assistant'],
      created_at: '2025-12-05T20:33:54Z', vector_similarity: 0.654, asked: 'What is "stderr"?',
    }]);
  });

  it('orders by the closeness of the question, one entry per reply, and drops rows it cannot place', () => {
    const out = replyTurnCandidates([
      row('q1', 'r1', 'About stderr.'),
      row('q2', 'r2', 'Explaining.'),
      row('q2', 'r1', 'About stderr.'),
      row('unknown', 'r3', 'Stray.'),
      row('q1', 'r4', '  '),
      null,
    ], prompts);
    expect(out.map((c) => c.id)).toEqual(['r2', 'r1']);
    // r1 was returned for both prompts: it keeps the closer one.
    expect(out[1].asked).toBe('Explain');
    expect(replyTurnCandidates(null, prompts)).toEqual([]);
    expect(replyTurnCandidates([row('q1', 'r1', 'x')], null)).toEqual([]);
  });
});

describe('replyPassages', () => {
  const candidates = [
    { id: 'r1', content: 'Standard error is one of three streams.', speakers: ['assistant'], platform: 'claude', created_at: '2025-12-05T20:33:54Z', vector_similarity: 0.654, asked: 'What is "stderr"?' },
    { id: 'r2', content: 'Explaining.', speakers: ['assistant'], vector_similarity: 0.6, asked: 'Explain' },
  ];

  it('labels the reply with the question it answered', () => {
    const [first] = replyPassages(candidates, []);
    expect(first).toMatchObject({
      id: 'r1', turn_id: 'r1', kind: TURN_KIND, lane: REPLY_LANE, similarity: 0.654,
      heading: 'Reply to the user\'s message: "What is "stderr"?"',
      content: 'Standard error is one of three streams.',
    });
    const prompt = buildJudgePrompt('How did you explain standard error to me?', [first]);
    expect(prompt).toContain('[1] (said by an AI assistant, 2025-12-05) Reply to the user\'s message: "What is "stderr"?"\nStandard error is one of three streams.');
  });

  it('leaves out messages another lane already shows, and caps the count', () => {
    expect(replyPassages(candidates, ['r1']).map((p) => p.id)).toEqual(['r2']);
    const many = Array.from({ length: 9 }, (_, i) => ({ ...candidates[0], id: `r${i}` }));
    expect(replyPassages(many, [])).toHaveLength(JUDGE_REPLY_PASSAGES);
    expect(replyPassages(null, [])).toEqual([]);
  });

  it('a kept reply comes back as a search result', () => {
    const kept = replyPassages(candidates, []).slice(0, 1);
    const out = judgedTurnResults(kept, candidates);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: 'r1', judged: true, asked: 'What is "stderr"?' });
  });
});

describe('the judge has room for replies', () => {
  it('counts them in the most passages shown', () => {
    expect(JUDGE_REPLY_PASSAGES).toBeGreaterThan(0);
    expect(JUDGE_MAX_PASSAGES).toBe(JUDGE_TURN_PASSAGES + JUDGE_KEYWORD_PASSAGES + JUDGE_FACT_PASSAGES + JUDGE_FACT_WORD_PASSAGES + JUDGE_TIME_PASSAGES
      + JUDGE_SUBJECT_PASSAGES + JUDGE_SUBJECT_LABEL_PASSAGES + JUDGE_REPLY_PASSAGES + JUDGE_SECTION_PASSAGES);
  });
});

describe('the search wires the reply lane in', () => {
  const core = readFileSync('supabase/functions/_shared/get_relevant_memories.ts', 'utf8');
  const index = readFileSync('supabase/functions/search_memories/index.ts', 'utf8');

  it('the whole-message search hands over the short prompts it met', () => {
    expect(core).toMatch(/options\._capture\.shortPrompts = shortPrompts\(fastCandidates, query\)/);
  });

  it('the judge is shown their replies, before the sections, and can return them', () => {
    expect(index).toMatch(/admin\.rpc\("replies_to_turns", \{/);
    expect(index).toMatch(/\[\.\.\.timePassages, \.\.\.meaningPassages, \.\.\.wordPassages, \.\.\.statedPassages, \.\.\.statedWordPassages, \.\.\.answerPassages, \.\.\.sectionCandidates\.slice\(0, JUDGE_SECTION_PASSAGES\)\]/);
    expect(index).toMatch(/judgedTurnResults\(kept, \[\.\.\.timeTurns, \.\.\.usableTurns, \.\.\.keywordTurns, \.\.\.factTurns, \.\.\.factWordTurns, \.\.\.replyTurns\]\)/);
    expect(index).toMatch(/capture\.shortPrompts/);
  });
});

describe('the database function replies_to_turns', () => {
  const sql = readFileSync('supabase/migrations/20261223000000_replies_to_turns.sql', 'utf8');

  it('takes the very next message of the conversation, and only when an assistant said it soon after', () => {
    expect(sql).toMatch(/n\.conversation_id = q\.conversation_id/);
    expect(sql).toMatch(/n\.start_timestamp > q\.start_timestamp/);
    expect(sql).toMatch(/order by n\.start_timestamp asc\s+limit 1/);
    expect(sql).toMatch(/r\.speakers = array\['assistant'\]/);
    expect(sql).toContain(`r.start_timestamp - q.start_timestamp <= ${MAX_REPLY_GAP_MS}`);
  });

  it('reads one user only and keeps what the main search keeps out', () => {
    expect(sql).toMatch(/q\.user_id = p_user_id/);
    expect(sql).toMatch(/n\.user_id = p_user_id/);
    expect(sql).toMatch(/q\.speakers = array\['user'\]/);
    expect(sql).toMatch(/r\.exclude_from_search is null or r\.exclude_from_search = false/);
    expect(sql).toMatch(/r\.is_injection is null or r\.is_injection = false/);
    expect(sql).toMatch(/r\.deflection is null or r\.deflection < 0\.70/);
    expect(sql).toMatch(/is_vault_excluded\(p_project_id, r\.project_id\)/);
    expect(sql).toMatch(/p_project_id is null or r\.project_id = p_project_id/);
  });

  it('is for the server alone', () => {
    expect(sql).toContain('revoke all on function public.replies_to_turns(uuid, uuid[], uuid) from public, anon, authenticated;');
    expect(sql).toContain('grant execute on function public.replies_to_turns(uuid, uuid[], uuid) to service_role;');
  });
});

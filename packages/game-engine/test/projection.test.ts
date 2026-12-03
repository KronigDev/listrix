import { describe, expect, test } from 'vitest';
import { HANDLERS } from '../src/handlers/index.ts';
import { projectHost, projectPlayer, projectPublic, TRANSITIONS } from '../src/index.ts';
import { answering, judge, lobby, ok, step, submit, TOP5_LAENDER } from './helpers.ts';

describe('projections', () => {
  test('every command in the transition table has a handler', () => {
    expect(Object.keys(TRANSITIONS).filter((k) => !(k in HANDLERS))).toEqual([]);
  });

  test('no question is visible before the intro', () => {
    const s = step(lobby(), { type: 'game.start' });
    expect(projectPublic(s).question).toBeNull();
    expect(projectHost(s).questions).toHaveLength(3);
  });

  test('public view shows slots and only revealed answers', () => {
    const s = ok(judge(submit(answering(), 'A', 'Bayern'), 'correct', 'by'));
    const v = projectPublic(s);
    expect(v.question?.answerCount).toBe(16);
    expect(v.slots).toHaveLength(16);
    expect(v.slots?.[0]).toEqual({
      index: 0,
      rank: null,
      revealed: { answerId: 'by', text: 'Bayern', byPlayerId: 'A', points: 1 },
    });
    expect(v.slots?.[1]?.revealed).toBeNull();
    expect(v.revealed).toHaveLength(1);
    expect(v.roundNumber).toBe(1);
    expect(v.activePlayerId).toBe('A');
  });

  test('without showAnswerCount there are no slots or count', () => {
    const v = projectPublic(answering({ showAnswerCount: false }));
    expect(v.slots).toBeNull();
    expect(v.question?.answerCount).toBeNull();
  });

  test('ordered questions place reveals at their rank', () => {
    const s = ok(
      judge(submit(answering({ mode: 'ranking' }, [TOP5_LAENDER]), 'A', 'China'), 'correct', 'r4'),
    );
    const v = projectPublic(s);
    expect(v.slots?.[3]).toMatchObject({ index: 3, rank: 4, revealed: { text: 'China' } });
    expect(v.slots?.[0]).toMatchObject({ rank: 1, revealed: null });
  });

  test('pending attempt text is not public; wrong text follows the setting', () => {
    const pending = submit(answering(), 'A', 'Mallorca');
    expect(projectPublic(pending).lastAttempt).toEqual({
      playerId: 'A',
      verdict: 'pending',
      text: null,
      answerText: null,
    });
    const wrong = ok(judge(pending, 'wrong'));
    expect(projectPublic(wrong).lastAttempt?.text).toBe('Mallorca');
    const hidden = ok(
      judge(submit(answering({ showWrongAnswersPublicly: false }), 'A', 'Mallorca'), 'wrong'),
    );
    expect(projectPublic(hidden).lastAttempt?.text).toBeNull();
  });

  test('player view says whether the player may answer', () => {
    const s = answering();
    expect(projectPlayer(s, 'A').me).toEqual({ playerId: 'A', canAnswer: true, notesEditable: false });
    expect(projectPlayer(s, 'B').me.canAnswer).toBe(false);
  });

  test('host view adds match suggestions for the pending attempt', () => {
    const v = projectHost(submit(answering(), 'A', 'Bayren'));
    expect(v.pendingMatch?.exact).toBeNull();
    expect(v.pendingMatch?.suggestions[0]?.answerId).toBe('by');
    expect(v.undoAvailable).toBe(3);
    expect(v.lastUndoable).toBe('turn.start');
    expect('undoStack' in v).toBe(false);
  });

  test('standings and finished views include results', () => {
    const s = step(step(answering(), { type: 'round.end' }), { type: 'standings.show' });
    expect(projectPublic(s).results?.ranking).toHaveLength(3);
    expect(projectPublic(answering()).results).toBeNull();
  });
});

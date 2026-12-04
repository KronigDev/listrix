import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QuestionSetFileSchema, fold } from '@listrix/shared';
import { describe, expect, test } from 'vitest';

const DIR = fileURLToPath(new URL('../../../content/question-sets', import.meta.url));
const files = readdirSync(DIR).filter((f) => f.endsWith('.json'));

describe('shipped question sets', () => {
  test('there are at least 5 valid sets with at least 50 questions in total', () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
    let total = 0;
    for (const f of files) {
      const raw = readFileSync(join(DIR, f), 'utf8');
      const r = QuestionSetFileSchema.safeParse(JSON.parse(raw));
      expect(r.success, `${f}: ${r.success ? '' : JSON.stringify(r.error.issues.slice(0, 3))}`).toBe(true);
      if (r.success) total += r.data.questions.length;
      expect(raw).not.toMatch(/pietsmiet/iu);
    }
    expect(total).toBeGreaterThanOrEqual(50);
  });

  test('every question names a source', () => {
    for (const f of files) {
      const set = QuestionSetFileSchema.parse(JSON.parse(readFileSync(join(DIR, f), 'utf8')));
      for (const q of set.questions) expect(q.source?.trim().length, `${f}/${q.id}`).toBeGreaterThan(10);
    }
  });

  test('big-list sets exist and every question in them has at least 20 answers', () => {
    const bigLists = files.filter((f) => f.startsWith('grosse-listen-'));
    expect(bigLists.length).toBeGreaterThanOrEqual(5);
    for (const f of bigLists) {
      const set = QuestionSetFileSchema.parse(JSON.parse(readFileSync(join(DIR, f), 'utf8')));
      for (const q of set.questions) expect(q.answers.length, `${f}/${q.id}`).toBeGreaterThanOrEqual(20);
    }
  });

  test('no two answers of a question collide after normalization (text and aliases)', () => {
    for (const f of files) {
      const set = QuestionSetFileSchema.parse(JSON.parse(readFileSync(join(DIR, f), 'utf8')));
      for (const q of set.questions) {
        const owner = new Map<string, string>();
        for (const a of q.answers) {
          for (const form of new Set([a.text, ...a.aliases].map(fold))) {
            const other = owner.get(form);
            expect(
              other === undefined || other === a.id,
              `${f}/${q.id}: „${form}“ in ${other} und ${a.id}`,
            ).toBe(true);
            owner.set(form, a.id);
          }
        }
      }
    }
  });
});

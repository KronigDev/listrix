import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { QuestionSetFileSchema } from '@listrix/shared';
import { eq } from 'drizzle-orm';
import type { Db } from '../db/pool.ts';
import { questionSets, seedTombstones } from '../db/schema.ts';
import { importFile, publishSet } from './service.ts';

/**
 * Importiert mitgelieferte Sets als veröffentlichte Instanz-Sets ohne Eigentümer.
 * Idempotent über `seed_key` (Dateiname): bereits importierte Sets werden nicht erneut angelegt, gelöschte ebenso
 * wenig – beim Löschen hinterlässt ein mitgeliefertes Set einen Eintrag in `seed_tombstones`.
 */
export async function seedContent(db: Db, dir: string): Promise<{ imported: number; skipped: number }> {
  let files: string[];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  } catch {
    return { imported: 0, skipped: 0 };
  }
  let imported = 0;
  let skipped = 0;
  for (const f of files) {
    const key = basename(f, '.json').slice(0, 80);
    const [existing] = await db
      .select({ id: questionSets.id })
      .from(questionSets)
      .where(eq(questionSets.seedKey, key));
    const [deleted] = existing
      ? []
      : await db
          .select({ key: seedTombstones.seedKey })
          .from(seedTombstones)
          .where(eq(seedTombstones.seedKey, key));
    if (existing || deleted) {
      skipped++;
      continue;
    }
    const file = QuestionSetFileSchema.parse(JSON.parse(await readFile(join(dir, f), 'utf8')));
    const id = await importFile(db, null, file, 'instance');
    await db.update(questionSets).set({ seedKey: key }).where(eq(questionSets.id, id));
    await publishSet(db, null, id);
    imported++;
  }
  return { imported, skipped };
}

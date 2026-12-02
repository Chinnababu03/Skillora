import { z } from 'zod';
import { CURRENT_SCHEMA_VERSION, type SkilloraDatabase } from '../db/skilloraDb';

const backupPayloadSchema = z.object({
  app: z.literal('skillora'),
  schemaVersion: z.number().int().min(1).max(CURRENT_SCHEMA_VERSION),
  exportedAt: z.string(),
  tables: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))),
});

export type BackupPayload = z.infer<typeof backupPayloadSchema>;

export interface BackupSummary {
  schemaVersion: number;
  exportedAt: string;
  totalRecords: number;
  tableCounts: Record<string, number>;
}

export async function exportWorkspaceBackup(db: SkilloraDatabase): Promise<BackupPayload> {
  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const table of db.tables) {
    const rows = await table.toArray();
    tables[table.name] = rows as Record<string, unknown>[];
  }

  return {
    app: 'skillora',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    tables,
  };
}

export function parseAndValidateBackup(rawJson: string):
  | {
      ok: true;
      payload: BackupPayload;
      summary: BackupSummary;
    }
  | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON file.' };
  }

  const result = backupPayloadSchema.safeParse(parsed);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      ok: false,
      error: issue
        ? `Invalid Skillora backup: ${issue.path.join('.')} ${issue.message}`
        : 'Invalid Skillora backup format.',
    };
  }

  const tableCounts: Record<string, number> = {};
  let totalRecords = 0;
  for (const [name, rows] of Object.entries(result.data.tables)) {
    tableCounts[name] = rows.length;
    totalRecords += rows.length;
  }

  return {
    ok: true,
    payload: result.data,
    summary: {
      schemaVersion: result.data.schemaVersion,
      exportedAt: result.data.exportedAt,
      totalRecords,
      tableCounts,
    },
  };
}

export async function restoreWorkspaceBackup(
  db: SkilloraDatabase,
  payload: BackupPayload
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await db.transaction('rw', db.tables, async () => {
      for (const table of db.tables) {
        await table.clear();
        const rows = payload.tables[table.name];
        if (Array.isArray(rows) && rows.length > 0) {
          await table.bulkPut(rows);
        }
      }
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to restore backup transactionally.',
    };
  }
}

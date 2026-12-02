import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  exportWorkspaceBackup,
  parseAndValidateBackup,
  restoreWorkspaceBackup,
  type BackupSummary,
} from '../backup/backupService';
import type { SkilloraDatabase } from '../db/skilloraDb';
import { firestore } from './firebaseConfig';

export async function saveWorkspaceToCloud(
  db: SkilloraDatabase,
  userId: string
): Promise<{ ok: true; summary: BackupSummary } | { ok: false; error: string }> {
  if (!firestore) {
    return { ok: false, error: 'Firebase Firestore is not configured.' };
  }
  try {
    const payload = await exportWorkspaceBackup(db);
    const serialized = JSON.stringify(payload);
    const parsed = parseAndValidateBackup(serialized);
    if (!parsed.ok) return { ok: false, error: parsed.error };

    await setDoc(doc(firestore, 'users', userId, 'backups', 'latest'), {
      payloadJson: serialized,
      schemaVersion: payload.schemaVersion,
      updatedAt: new Date().toISOString(),
      totalRecords: parsed.summary.totalRecords,
    });
    return { ok: true, summary: parsed.summary };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save workspace to cloud.',
    };
  }
}

export async function restoreWorkspaceFromCloud(
  db: SkilloraDatabase,
  userId: string
): Promise<{ ok: true; totalRecords: number } | { ok: false; error: string }> {
  if (!firestore) {
    return { ok: false, error: 'Firebase Firestore is not configured.' };
  }
  try {
    const snap = await getDoc(doc(firestore, 'users', userId, 'backups', 'latest'));
    if (!snap.exists()) {
      return { ok: false, error: 'No cloud backup found for this account yet.' };
    }
    const data = snap.data() as { payloadJson?: string };
    if (!data.payloadJson) {
      return { ok: false, error: 'Cloud backup is empty or corrupted.' };
    }
    const parsed = parseAndValidateBackup(data.payloadJson);
    if (!parsed.ok) return { ok: false, error: parsed.error };

    const restored = await restoreWorkspaceBackup(db, parsed.payload);
    if (!restored.ok) return { ok: false, error: restored.error };
    return { ok: true, totalRecords: parsed.summary.totalRecords };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to restore workspace from cloud.',
    };
  }
}

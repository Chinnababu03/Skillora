import type { User } from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, setDoc, writeBatch } from 'firebase/firestore';
import type { SkilloraDatabase } from '../db/skilloraDb';
import { seedStarterWorkspaceIfEmpty } from '../seed/seedLoader';
import { firestore } from './firebaseConfig';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

/**
 * Persists the signed-in user's login & account metadata to `users/{uid}` in Firestore.
 */
export async function syncUserAccountMetadata(user: User): Promise<void> {
  if (!firestore) return;
  const now = new Date().toISOString();
  await setDoc(
    doc(firestore, 'users', user.uid),
    stripUndefined({
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? 'Learner',
      photoURL: user.photoURL ?? null,
      providerId: user.providerData[0]?.providerId ?? 'password',
      lastLoginAt: now,
      updatedAt: now,
    }),
    { merge: true }
  );
}

/**
 * Hydrates all Skillora tables from `users/{uid}/{tableName}` in Firestore.
 * If the user's cloud workspace is empty (e.g. newly registered user),
 * seeds the starter curriculum and pushes it to Firestore.
 */
export async function hydrateFromFirestore(
  db: SkilloraDatabase,
  user: User
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!firestore) {
    return { ok: false, error: 'Firestore is not configured.' };
  }
  const fs = firestore;

  try {
    await syncUserAccountMetadata(user);

    // Clear local cache first so no previous user's records leak
    await db.transaction('rw', db.tables, async () => {
      for (const table of db.tables) {
        await table.clear();
      }
    });

    let totalCloudDocs = 0;
    const loadedByTable: Record<string, Record<string, unknown>[]> = {};

    for (const table of db.tables) {
      const snap = await getDocs(collection(fs, 'users', user.uid, table.name));
      const rows: Record<string, unknown>[] = [];
      snap.forEach((d) => {
        rows.push(d.data());
      });
      loadedByTable[table.name] = rows;
      totalCloudDocs += rows.length;
    }

    if (totalCloudDocs > 0) {
      await db.transaction('rw', db.tables, async () => {
        for (const table of db.tables) {
          const rows = loadedByTable[table.name];
          if (rows && rows.length > 0) {
            await table.bulkPut(rows);
          }
        }
      });
    }

    const hasCurriculum =
      (loadedByTable.roles?.length ?? 0) > 0 ||
      (loadedByTable.learningPaths?.length ?? 0) > 0 ||
      (loadedByTable.courses?.length ?? 0) > 0;

    if (!hasCurriculum) {
      // Seed starter curriculum if user has no roles, journeys, or courses yet
      const seedRes = await seedStarterWorkspaceIfEmpty(db);
      if (seedRes.seeded) {
        await pushAllTablesToFirestore(db, user.uid);
      }
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to load workspace from Firestore.',
    };
  }
}

async function pushAllTablesToFirestore(db: SkilloraDatabase, uid: string): Promise<void> {
  if (!firestore) return;
  const fs = firestore;

  // Firestore batches support max 500 ops
  let batch = writeBatch(fs);
  let opCount = 0;

  for (const table of db.tables) {
    const rows = (await table.toArray()) as Array<Record<string, unknown> & { id?: string }>;
    for (const row of rows) {
      const docId = String(row.id ?? crypto.randomUUID());
      batch.set(doc(fs, 'users', uid, table.name, docId), stripUndefined(row));
      opCount += 1;
      if (opCount >= 450) {
        await batch.commit();
        batch = writeBatch(fs);
        opCount = 0;
      }
    }
  }

  if (opCount > 0) {
    await batch.commit();
  }
}

/**
 * Attaches real-time Dexie table hooks so every create, update, or delete
 * writes directly to `users/{uid}/{tableName}/{docId}` in Firestore.
 * Returns a cleanup function to detach hooks on sign-out.
 */
export function attachFirestoreWriteSync(db: SkilloraDatabase, uid: string): () => void {
  if (!firestore) return () => {};
  const fs = firestore;

  const cleanups: Array<() => void> = [];

  for (const table of db.tables) {
    const tableName = table.name;

    const onCreating = (primKey: unknown, obj: Record<string, unknown>) => {
      const id = String(obj.id ?? primKey ?? '');
      if (!id) return;
      void setDoc(doc(fs, 'users', uid, tableName, id), stripUndefined(obj)).catch((err) => {
        console.error(`[Firestore sync create ${tableName}/${id}]`, err);
      });
    };

    const onUpdating = (
      modifications: Record<string, unknown>,
      primKey: unknown,
      obj: Record<string, unknown>
    ) => {
      const id = String(obj.id ?? primKey ?? '');
      if (!id) return;
      const merged = { ...obj, ...modifications };
      void setDoc(doc(fs, 'users', uid, tableName, id), stripUndefined(merged)).catch((err) => {
        console.error(`[Firestore sync update ${tableName}/${id}]`, err);
      });
    };

    const onDeleting = (primKey: unknown, obj: Record<string, unknown>) => {
      const id = String(obj?.id ?? primKey ?? '');
      if (!id) return;
      void deleteDoc(doc(fs, 'users', uid, tableName, id)).catch((err) => {
        console.error(`[Firestore sync delete ${tableName}/${id}]`, err);
      });
    };

    table.hook('creating', onCreating as never);
    table.hook('updating', onUpdating as never);
    table.hook('deleting', onDeleting as never);

    cleanups.push(() => {
      table.hook('creating').unsubscribe(onCreating as never);
      table.hook('updating').unsubscribe(onUpdating as never);
      table.hook('deleting').unsubscribe(onDeleting as never);
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

/**
 * Clears all local IndexedDB tables (used on sign-out so nothing stays local).
 */
export async function clearLocalWorkspace(db: SkilloraDatabase): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
    }
  });
}

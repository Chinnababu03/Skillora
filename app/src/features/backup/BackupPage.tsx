import { CheckCircle2, Cloud, DatabaseBackup, Download, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useDatabase } from '../../data/db/databaseContext';
import { useAuth } from '../../data/firebase/useAuth';
import {
  restoreWorkspaceFromCloud,
  saveWorkspaceToCloud,
} from '../../data/firebase/cloudBackupService';
import {
  exportWorkspaceBackup,
  parseAndValidateBackup,
  restoreWorkspaceBackup,
  type BackupPayload,
  type BackupSummary,
} from '../../data/backup/backupService';
import { Button, ConfirmDialog } from '../../components/ui';

export function BackupPage() {
  const { db } = useDatabase();
  const { user, configured: firebaseConfigured } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<{
    payload: BackupPayload;
    summary: BackupSummary;
  } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    if (!db) return;
    setExporting(true);
    setError(null);
    setStatusMessage(null);
    try {
      const payload = await exportWorkspaceBackup(db);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `skillora-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMessage('Backup JSON exported.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export backup.');
    }
    setExporting(false);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatusMessage(null);
    const text = await file.text();
    const parsed = parseAndValidateBackup(text);
    if (!parsed.ok) {
      setPendingRestore(null);
      setError(parsed.error);
      return;
    }
    setPendingRestore({ payload: parsed.payload, summary: parsed.summary });
  }

  async function handleConfirmRestore() {
    if (!db || !pendingRestore) return;
    setRestoring(true);
    const res = await restoreWorkspaceBackup(db, pendingRestore.payload);
    setRestoring(false);
    setConfirmOpen(false);
    if (res.ok) {
      setStatusMessage(
        `Restored ${pendingRestore.summary.totalRecords} records from backup successfully.`
      );
      setPendingRestore(null);
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <DatabaseBackup className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-text">Import / Export</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Your workspace lives locally in IndexedDB. Export a versioned JSON backup anytime or
            restore from a previous snapshot.
          </p>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}

      {statusMessage ? (
        <p className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-green-700 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {statusMessage}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6">
          <div>
            <h3 className="font-display text-base font-bold text-text">Export workspace</h3>
            <p className="mt-1 text-sm text-text-muted">
              Download all roles, journeys, courses, notes, study sessions, evidence, reviews, and
              XP history as a single JSON file.
            </p>
          </div>
          <Button
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => void handleExport()}
            loading={exporting}
            disabled={!db}
          >
            Export JSON backup
          </Button>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6">
          <div>
            <h3 className="font-display text-base font-bold text-text">Import &amp; restore</h3>
            <p className="mt-1 text-sm text-text-muted">
              Select a Skillora backup JSON file to validate its schema and preview record counts
              before restoring.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-bg">
            <Upload className="h-4 w-4" aria-hidden="true" />
            Choose backup JSON
            <input
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleFileSelect(e)}
              className="sr-only"
              aria-label="Choose backup JSON file"
            />
          </label>
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Cloud className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-text">
                Cloud Backup &amp; Sync (Firebase)
              </h3>
              <p className="mt-0.5 text-sm text-text-muted">
                {user
                  ? `Signed in as ${user.email ?? user.uid}. Save or restore your workspace in Firestore.`
                  : firebaseConfigured
                    ? 'Sign in to back up and restore your workspace across devices.'
                    : 'Add VITE_FIREBASE_* keys in .env to enable Firebase cloud backup.'}
              </p>
            </div>
          </div>
          {user ? (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                loading={cloudBusy}
                disabled={!db}
                onClick={async () => {
                  if (!db) return;
                  setCloudBusy(true);
                  setError(null);
                  setStatusMessage(null);
                  const res = await saveWorkspaceToCloud(db, user.uid);
                  setCloudBusy(false);
                  if (res.ok) {
                    setStatusMessage(
                      `Saved ${res.summary.totalRecords} records to Firebase cloud.`
                    );
                  } else {
                    setError(res.error);
                  }
                }}
              >
                Save to Cloud
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={cloudBusy}
                disabled={!db}
                onClick={async () => {
                  if (!db) return;
                  setCloudBusy(true);
                  setError(null);
                  setStatusMessage(null);
                  const res = await restoreWorkspaceFromCloud(db, user.uid);
                  setCloudBusy(false);
                  if (res.ok) {
                    setStatusMessage(`Restored ${res.totalRecords} records from Firebase cloud.`);
                  } else {
                    setError(res.error);
                  }
                }}
              >
                Restore from Cloud
              </Button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex h-9 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Sign in
            </Link>
          )}
        </div>
      </section>

      {pendingRestore ? (
        <section
          className="space-y-4 rounded-2xl border border-primary/30 bg-surface p-6"
          aria-label="Backup preview"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-text">
                Backup ready to restore
              </h3>
              <p className="text-xs text-text-muted">
                Schema v{pendingRestore.summary.schemaVersion} · Exported{' '}
                {new Date(pendingRestore.summary.exportedAt).toLocaleString()} ·{' '}
                {pendingRestore.summary.totalRecords} total records
              </p>
            </div>
            <Button onClick={() => setConfirmOpen(true)}>Restore backup</Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(pendingRestore.summary.tableCounts)
              .filter(([, count]) => count > 0)
              .map(([name, count]) => (
                <span
                  key={name}
                  className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1 text-xs text-text"
                >
                  {name}: <strong>{count}</strong>
                </span>
              ))}
          </div>
        </section>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmRestore}
        title="Restore workspace from backup?"
        description="This replaces your current local workspace data transactionally with the selected backup."
        confirmLabel="Restore now"
        loading={restoring}
      />
    </div>
  );
}

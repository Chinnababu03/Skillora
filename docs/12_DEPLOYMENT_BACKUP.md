# 12 — Deployment, Backup, and Restore

## 1. Local development

Suggested commands after project scaffolding:

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

Define exact scripts in `package.json` during implementation.

## 2. Production build

- Build a static client-side application.
- Configure SPA fallback so deep links resolve to `index.html`.
- Set a visible application version.
- Do not place secrets in client-side environment variables.
- Test the production build locally before deployment.
- Serve over HTTPS.

## 3. Hosting

Any static hosting provider supporting HTTPS and SPA fallback is suitable. Vercel, Netlify, or Cloudflare Pages are options. Keep the application portable and avoid provider-specific APIs in core logic.

## 4. Backup format

Use the versioned `skillora-backup` JSON contract defined in `05_DATA_MODEL.md`. Include all persisted tables, app version, schema version, and export timestamp.

## 5. Restore workflow

1. User selects a JSON backup.
2. Validate file type, size, format, schema version, records, IDs, and relationships.
3. Show import summary and warnings.
4. Offer a fresh export of current data.
5. Require explicit confirmation.
6. Replace or merge only according to a clearly selected supported mode; for first release, full replace is simpler and safer.
7. Perform restore in a transaction or staging database.
8. Recalculate derived summaries and report the result.

## 6. Recovery expectations

- Local browser storage is not cloud backup.
- Encourage periodic exports, especially before browser/device changes.
- Invalid imports must not modify current data.
- Do not claim sync or automatic backup unless implemented and verified.

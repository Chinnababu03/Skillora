# 04 — Application Architecture

## 1. Architecture style

Build a local-first single-page application with clear separation between presentation, application use cases, domain rules, and persistence. The first release does not require an API server.

```text
React UI (routes, layouts, components)
              |
Feature hooks and application use cases
              |
Domain entities, validation, and business rules
              |
Repository interfaces
              |
Dexie.js repositories / IndexedDB
              |
Versioned JSON export and restore
```

External learning resources are user-managed URLs. The app opens them when requested; it does not proxy or scrape external pages in the first release.

## 2. Recommended stack

| Concern | Recommendation |
|---|---|
| Language | TypeScript |
| UI | React |
| Build tooling | Vite |
| Styling | Tailwind CSS |
| Navigation | React Router |
| Local database | Dexie.js + IndexedDB |
| Validation | Zod |
| Forms | React Hook Form (optional, useful for complex forms) |
| Charts | Recharts |
| Icons | Lucide |
| Unit/component tests | Vitest + React Testing Library |
| E2E tests | Playwright |
| Formatting/linting | Prettier + ESLint |

Use maintained stable versions at implementation time and pin dependencies in the lockfile. Do not hard-code assumptions about a particular tool version in curriculum content.

## 3. Suggested source structure

```text
app/src/
├── app/                    # router, providers, app shell
├── components/             # shared UI primitives and patterns
├── features/
│   ├── dashboard/
│   ├── roles/
│   ├── journeys/
│   ├── courses/
│   ├── modules/
│   ├── lessons/
│   ├── tasks/
│   ├── resources/
│   ├── progress/
│   ├── sessions/
│   ├── notes/
│   ├── assessments/
│   ├── mentor/
│   ├── gamification/
│   ├── analytics/
│   └── settings/
├── domain/                 # entity types, enums, invariants
├── services/               # application use cases and selectors
├── data/
│   ├── db/                 # Dexie database and migrations
│   ├── repositories/       # repository implementations
│   └── backup/             # validation, export, import
├── hooks/
├── lib/
├── styles/
└── tests/
```

## 4. Engineering boundaries

- UI components must not contain duplicate progress or gamification business rules.
- Feature hooks call application services, not raw IndexedDB tables.
- Services enforce invariants and coordinate repository operations.
- Repository interfaces hide Dexie so a future cloud repository can be added.
- Domain models must not import React, UI components, or browser-specific modules.
- Data migrations must be explicit and versioned.
- Progress, XP, streaks, and analytics must be derived through tested selectors/services.

## 5. Local-first requirements

- Initialize the database before loading data-dependent screens.
- Provide loading and database-error states.
- Use transactions for multi-record operations and restore.
- Store timestamps in ISO 8601 UTC; render using the learner's locale/timezone.
- Maintain a schema version and migration history.
- Do not silently discard or overwrite records on migration/import failure.

## 6. Future cloud-sync seam

Do not implement cloud sync in the first release. Keep UI and domain code independent of Dexie. A future sync design must cover authentication, per-user authorization, stable IDs, updates/deletions, conflict resolution, encryption, sync state, retry, and account deletion.

## 7. Performance expectations

- Index parent IDs, status, type, and frequently filtered timestamps.
- Debounce global search.
- Use pagination or virtualized lists if record volume requires it.
- Lazy-load non-critical routes and analytics views.
- Avoid storing large binary files in IndexedDB; store URLs or references.
- Keep calculated summaries memoized where appropriate, but always derive them from source records.

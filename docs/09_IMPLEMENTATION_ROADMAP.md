# 09 — Implementation Roadmap

## Delivery approach

Build in vertical slices. Each phase should leave the application runnable and testable. Prioritize correct data handling and the learning workflow before decorative gamification.

## Phase 0 — Project foundation and brand system

Deliver:
- React + TypeScript + Vite scaffold.
- ESLint, Prettier, test setup, and environment conventions.
- Skillora design tokens, typography, icons, logo placeholder, and theme support.
- Responsive application shell and navigation.
- Basic route structure and empty states.

Exit criteria:
- App runs locally and production build succeeds.
- Brand tokens are centralized and not duplicated across components.
- Desktop and mobile shell are usable.

## Phase 1 — Domain and persistence foundation

Deliver:
- Typed domain entities and enums.
- Dexie database and initial schema.
- Versioned migrations.
- Repository interfaces and implementations.
- Zod validation for user input.
- Seed-data loading mechanism.

Exit criteria:
- Create/read/update/archive data survives refresh.
- Migration test passes.
- Database failures produce a visible recoverable state.

## Phase 2 — Content management

Deliver:
- Role and journey management.
- Course, module, lesson, and task editor.
- Reordering, duplication, moving, archiving, and safe deletion.
- Search and basic filters.

Exit criteria:
- User can create a new role and a full custom curriculum without code changes.
- Moving content preserves relationships and history.

## Phase 3 — Learning workspace and resource library

Deliver:
- Lesson workspace.
- Resource Vault and resource metadata.
- Task acceptance criteria.
- Notes, tags, and personal reflections.

Exit criteria:
- Every lesson can be studied and practised with attached resources and notes.
- Unverified resources are clearly labelled.

## Phase 4 — Progress, time, assessment, and evidence

Deliver:
- Status tracking and parent progress calculation.
- Study timer and manual time entries.
- Assessments and attempts.
- Evidence links and portfolio project milestones.
- Skill proficiency records.

Exit criteria:
- Completion and mastery are distinct and test-covered.
- History is retained when work is revised.

## Phase 5 — Mentor Desk and Skillora gamification

Deliver:
- Mentor review rubrics.
- Self/human/external-tool reviewer distinctions.
- XP transaction ledger.
- Ranks, badges, optional streaks, and weekly quests.
- Gamification settings and reduced-motion handling.

Exit criteria:
- Rewards are deduplicated and tied to meaningful work.
- Gamification can be disabled without losing learning records.

## Phase 6 — Dashboard, analytics, and recommendations

Deliver:
- Home Base dashboard.
- Next Best Task logic with explanation.
- Growth Stats and accessible chart summaries.
- Weekly targets and activity history.

Exit criteria:
- Recommendations respect prerequisites and current focus.
- Analytics clearly distinguish time, completion, assessment, and mastery.

## Phase 7 — Starter content, quality, and release

Deliver:
- Seed the initial Data Engineering journey.
- Add curated resource records with verification metadata.
- Test end-to-end journeys.
- Test backup/restore.
- Complete accessibility and responsive QA.
- Write setup and user documentation.
- Deploy static application over HTTPS.

Exit criteria:
- Definition of Done in `13_DEFINITION_OF_DONE.md` is satisfied.

## Deferred enhancements

- Authentication and multi-device cloud synchronization.
- Calendar reminders and notifications.
- AI-assisted resource discovery or feedback.
- Public sharing and collaborative journeys.
- Advanced quiz authoring and imported course standards.
- Resource link checking service.

Do not start deferred work until the core learning and data-preservation workflows are reliable.

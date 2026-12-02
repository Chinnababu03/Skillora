# 13 — Definition of Done

A release is ready only when all applicable items are verified.

## Brand and experience
- [ ] Product name is Skillora across application title, UI, metadata, and docs.
- [ ] Tagline and brand tokens match `00_BRAND_IDENTITY.md`.
- [ ] Light and dark themes are usable.
- [ ] Gamification is playful but restrained and can be reduced or disabled.
- [ ] Role-agnostic language and structure are used throughout.

## Content management
- [ ] User can create multiple roles and journeys.
- [ ] User can create standalone courses.
- [ ] User can add/edit/archive/reorder courses, modules, lessons, tasks, resources, and projects.
- [ ] Moving content preserves linked notes, resources, progress, and evidence.
- [ ] Starter Data Engineering content is editable and is not the only available path.

## Learning and mastery
- [ ] Statuses include Not started, In progress, Blocked, Needs review, Completed, and Mastered.
- [ ] Parent progress is derived consistently.
- [ ] Empty content does not misleadingly show 100% completion.
- [ ] Mastery requires configured evidence or assessment.
- [ ] Assessment attempts and progress history are retained.
- [ ] Study time, confidence, and reflections can be recorded.
- [ ] Self-review is distinct from human review.

## Resources and mentor
- [ ] Resources show type, access, verification state, and last-checked date.
- [ ] Unverified/stale resources are clearly labelled.
- [ ] Mentor reviews provide strengths, gaps, and actions.
- [ ] The app does not claim a real human review when none occurred.

## Gamification
- [ ] XP uses an idempotent transaction ledger.
- [ ] Passive viewing/time alone does not generate substantial XP.
- [ ] Rewards have visible criteria.
- [ ] Gamification can be switched off without losing learning history.

## Data and reliability
- [ ] Core records persist after refresh.
- [ ] Schema is versioned and migrations are tested.
- [ ] JSON export includes all user-created data.
- [ ] JSON restore validates before changing data.
- [ ] Round-trip export/restore preserves relationships.
- [ ] Failed operations do not silently lose data.

## UX and accessibility
- [ ] Desktop, tablet, and mobile layouts are usable.
- [ ] Keyboard navigation works for core flows.
- [ ] Inputs have labels and validation messages.
- [ ] Status is not communicated by colour alone.
- [ ] Empty, loading, success, and failure states exist.
- [ ] Reduced-motion settings are respected.
- [ ] Destructive operations require confirmation.

## Engineering quality
- [ ] Type checking passes.
- [ ] Lint and formatting checks pass.
- [ ] Unit, integration, and critical E2E tests pass.
- [ ] Production build succeeds.
- [ ] No secrets are present in source control or client bundles.
- [ ] README documents setup, commands, data storage, and backup limitations.

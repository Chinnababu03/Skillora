# 10 — Test Strategy

## 1. Testing goals

Verify that Skillora preserves learning data, calculates progress honestly, supports flexible curriculum edits, and remains accessible across screen sizes.

## 2. Test levels

### Unit tests
Cover:
- Progress aggregation and mastery rules.
- Prerequisite evaluation and Next Best Task selection.
- XP reward eligibility and idempotency.
- Rank and badge criteria.
- Study session duration calculations.
- Resource verification reminders.
- Backup schema validation.

### Component tests
Cover:
- Forms and validation messages.
- Lesson status controls.
- Resource cards and filters.
- Timer controls.
- Mentor review rubric.
- Gamification settings.
- Empty, loading, success, and error states.

### Integration tests
Cover:
- Repositories with IndexedDB test implementation.
- Multi-record transactions.
- Reparenting content while preserving references.
- Archive/delete behaviour.
- Import/export round trips.
- Database migration from each supported prior schema.

### End-to-end tests
1. First launch → configure profile → create role → create journey.
2. Create course → module → lesson → task.
3. Add official documentation and a video resource.
4. Start/pause/stop a study session and verify duration.
5. Complete a task with evidence and verify parent progress.
6. Fail then pass an assessment and verify both attempts remain.
7. Add a custom course under another role.
8. Complete a mastery review and verify XP is awarded only once.
9. Export data, restore into a clean database, and verify relationships.
10. Complete a lesson workflow on a narrow mobile viewport using keyboard and touch.

## 3. Accessibility tests

- Keyboard-only navigation for core flows.
- Focus visibility and logical focus order.
- Labels and accessible error messages.
- Colour contrast and non-colour status indicators.
- Reduced-motion mode.
- Screen-reader-friendly charts, progress, and status announcements.

## 4. Quality gates

Before merge:
- TypeScript type-check passes.
- Lint and formatting checks pass.
- Unit, component, and relevant integration tests pass.
- Production build succeeds.

Before release:
- Critical end-to-end journeys pass.
- Backup/restore is tested against a clean database.
- Data migration is tested.
- Mobile and desktop layouts are checked.
- No unresolved high-severity accessibility, data-loss, or privacy issue remains.

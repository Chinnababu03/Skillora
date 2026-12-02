# 02 — Product Requirements

## 1. Functional requirements

### FR-01: Learner profile and preferences
- User can edit display name, experience summary, current skill level, career goals, weekly study target, timezone, and theme.
- Profile fields are optional and editable.
- User can configure gamification intensity and preferred learning session length.
- Application must not assume a fixed job title, role, or learning path.

### FR-02: Role management
- Create, view, edit, archive, restore, and delete roles.
- Role fields: name, description, target level, optional competencies, icon token, colour token, status, and timestamps.
- User-defined role names are supported; no role catalogue is hard-coded.
- Deleting a role must not silently delete linked journeys or course content.

### FR-03: Journey / learning path management
- Create, edit, duplicate, archive, restore, reorder, and delete journeys.
- A journey can link to zero, one, or multiple roles.
- Store goal, learner level, expected effort, optional target date, status, prerequisites, milestones, and linked courses.
- Support independent journeys not attached to a role.

### FR-04: Course and curriculum management
- Support hierarchy: Journey → Course → Stage/Module → Lesson → Quest/Task.
- Courses may exist independently of a journey.
- Create, read, update, archive, delete, duplicate, move, and reorder content entities.
- Support objectives, summaries, difficulty, tags, estimated duration, prerequisites, and completion criteria.
- Reparenting content must preserve its progress history, notes, evidence, and resource links.
- Destructive operations require a confirmation that explains affected child records and history.

### FR-05: Task and quest management
- Task types include read, watch, practise, code, build, quiz, explain, review, research, and custom.
- Each task can define instructions, acceptance criteria, estimated duration, priority, due date, required/optional status, and evidence requirements.
- Tasks can be linked to one lesson or a supported higher-level entity.
- User can add custom task types through a generic custom label.

### FR-06: Resource library
- Attach multiple resources to journeys, courses, modules, lessons, tasks, and assessments.
- Resource types: official documentation, video, course, article, tutorial, lab, dataset, repository, book, reference, and other.
- Store title, URL, provider, type, free/paid/freemium/unknown access, difficulty, language, summary, recommendation rationale, verification state, last-verified date, and review date.
- Allow user to add, edit, replace, archive, mark broken, mark outdated, and re-verify resources.
- Clearly label unverified resources. Do not claim a resource is current without a verification date.

### FR-07: Progress and mastery
- Track progress for tasks, lessons, modules, courses, journeys, and skills.
- Minimum statuses: Not started, In progress, Blocked, Needs review, Completed, and Mastered.
- Record start date, completion date, time spent, confidence, reflection, and optional manual override reason.
- Parent progress is derived from child records and configured requirements.
- Completion and mastery must remain distinct.
- Reopening completed work must not erase prior completion history.

### FR-08: Study sessions and goals
- Start, pause, resume, and stop a timer, or enter time manually.
- Associate a session with a lesson/task or leave it unassigned.
- Store session date, duration, note, and optional focus category.
- Support weekly study-time goals and optional daily targets.
- Display planned versus actual time without shaming or penalizing the user.

### FR-09: Notes and reflections
- Add notes to roles, journeys, courses, modules, lessons, tasks, resources, and projects.
- Support Markdown or plain text with safe preview.
- Support tags, search, edit, pin, and archive.
- Provide quick reflection prompts after tasks or assessments.

### FR-10: Evidence and portfolio links
- Attach evidence to tasks, projects, and assessments.
- Evidence types: URL, text, repository, commit, screenshot reference, file reference, test result, and other.
- Store title, description, value, created date, and optional visibility note.
- Do not upload or host large binaries in the first release; store references/links.

### FR-11: Assessments
- Support knowledge checks, practical assignments, oral explanation prompts, external assessment links, and custom assessments.
- Store questions or instructions, pass threshold, scoring approach, and required evidence.
- Record multiple attempts, scores, answers where applicable, pass/fail, feedback, and next actions.
- Assessment result must not silently overwrite user notes or evidence.

### FR-12: Mentor Desk
- Provide configurable review rubrics for conceptual understanding, correctness, edge cases, maintainability, performance, troubleshooting, and communication.
- Record reviewer type: self, human, or external tool.
- Capture strengths, gaps, recommended actions, and review date.
- Clearly label self-review; never imply a real human reviewer where none exists.
- Mentor review does not automatically award mastery unless the configured criteria are satisfied.

### FR-13: Gamification
- Provide XP, ranks, badges, optional streaks, weekly quests, and milestone challenges.
- XP rules must be visible and tied to meaningful actions.
- Passive time or video views alone must not produce significant XP.
- Prevent duplicate XP farming from repeated toggling or repeated submission of the same evidence.
- Gamification can be reduced or disabled without disabling core learning features.
- Rank and badge descriptions must not imply certification or job readiness.

### FR-14: Dashboard and recommendations
- Show active journeys, current focus, weekly study time, recent activity, upcoming targets, blocked items, and recent achievements.
- Provide a Next Best Task recommendation with a transparent reason.
- Recommendation logic must respect prerequisites, blocked status, due dates, selected focus, and task priority.
- User can dismiss or change the recommendation.
- Empty states provide helpful next actions.

### FR-15: Analytics
- Show learning time by week and by journey.
- Show completion and mastery separately.
- Show skill proficiency with evidence and assessment history.
- Show resource verification and stale-resource reminders.
- Do not create an opaque single score claiming overall career readiness.

### FR-16: Search and filters
- Search roles, journeys, courses, modules, lessons, tasks, resources, notes, and projects.
- Filter by status, difficulty, role, resource type, access type, and verification status where relevant.
- Search must be debounced and usable with a keyboard.

### FR-17: Backup and restore
- Export a versioned JSON backup containing every persisted entity and relationship.
- Validate selected backup before modifying data.
- Show record counts and warnings before import.
- Offer a pre-restore export of current data.
- Restore transactionally or fail without partial data replacement.

### FR-18: Settings and data control
- Configure theme, timezone, weekly goal, gamification intensity, default session duration, and dashboard preferences.
- Show local storage and backup guidance.
- Allow full data export and permanent reset with clear warnings.

## 2. Non-functional requirements

- **Usability:** Core learning actions should be understandable without documentation.
- **Responsive:** Support current desktop, tablet, and mobile viewports.
- **Accessibility:** Aim for WCAG 2.2 AA; keyboard navigation, clear focus, labels, contrast, and reduced motion.
- **Performance:** Common navigation and local reads should feel immediate for a personal library of several thousand curriculum records.
- **Reliability:** IndexedDB operations must handle errors visibly; migrations and bulk imports must be safe.
- **Maintainability:** Typed domain models, validation, modular features, tests, and documented decisions.
- **Privacy:** No learning records or notes transmitted to third-party analytics in the first release.
- **Portability:** JSON backup can be exported and restored independently of the hosting provider.
- **Internationalization readiness:** Store locale-sensitive values consistently and avoid hard-coded date formats.

## 3. Priority levels

- **P0 — Release blocker:** Role-agnostic content management, local persistence, progress, lesson workspace, resources, backup/restore, core accessibility, and seeded journey.
- **P1 — Important:** Study timer, notes, evidence, assessments, Mentor Desk, XP/badges, analytics, filters, dark mode.
- **P2 — Later:** Cloud sync, authentication, reminders, calendar integrations, advanced quiz builder, AI-assisted content recommendations, public sharing.

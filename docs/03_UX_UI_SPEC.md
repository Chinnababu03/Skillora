# 03 — UX and UI Specification

## 1. Experience direction

Skillora should feel like a premium modern SaaS product with the energy of a well-designed learning game. It must not look like a children's app, a generic school LMS, or a dense enterprise admin console.

### Visual principles
- Use the Skillora brand tokens from `00_BRAND_IDENTITY.md`.
- Use a clean hierarchy, generous spacing, rounded but restrained surfaces, and concise content.
- Use purple as the main action colour and lime selectively for achievements.
- Use progress visualizations to communicate real activity, not decorate empty states.
- Keep animation short, purposeful, and optional through reduced-motion support.
- Support light and dark themes.

## 2. Main navigation

### Learn
- Home Base (dashboard)
- My Journeys
- Roles
- Courses
- Resource Vault
- Quests & Projects

### Improve
- Growth Stats
- Challenges & Assessments
- Mentor Desk
- My Notes
- Achievements

### Manage
- Add Content
- Import / Export
- Settings

Navigation labels can use Skillora vocabulary, but page headings and forms should retain clear conventional language where needed.

## 3. Required screens

### 3.1 Home Base / dashboard
Show:
- Welcome and current learning focus.
- Active journeys and their completion/mastery indicators.
- Weekly target versus actual learning time.
- Next Best Task and its reason.
- Current quests and blocked/prerequisite work.
- Recent activity and earned achievements.
- Quick actions: add journey, add course, log study session, add note.
- Clear empty state for a new learner.

Do not show a single unexplained readiness score. Separate activity, completion, assessment, and mastery.

### 3.2 Journey list and detail
- List journeys with title, linked roles, level, status, target date, effort estimate, and progress.
- Journey detail includes goal, prerequisites, milestones, ordered courses, completion criteria, and notes.
- Allow create, edit, duplicate, archive, reorder, and delete.
- Support standalone journeys without a linked role.

### 3.3 Role management
- Show the user's role library and linked journeys.
- Role detail includes goal, target level, competency list, and related journeys.
- Adding a role must be quick and must not require a predefined role taxonomy.

### 3.4 Course detail
- Show description, learning objectives, difficulty, estimated duration, journey association, resources, and modules.
- Modules expand to lessons with statuses and task counts.
- Provide clear add/edit/reorder actions.

### 3.5 Lesson workspace
Use a consistent information architecture:
1. Breadcrumb, course/module context, lesson title, and status.
2. Learning objectives and prerequisite check.
3. Primary resource and supporting resources.
4. Key concepts / personal notes.
5. Quests with instructions and acceptance criteria.
6. Practice area or external lab links.
7. Knowledge check / interview questions.
8. Evidence and project links.
9. Study timer, time log, confidence, and reflection.
10. Mentor review and mastery criteria.

A lesson should remain useful even when some sections are not configured. Do not display empty panels that add no value.

### 3.6 Resource Vault
- Search and filter by resource type, provider, free/paid access, difficulty, language, and verification state.
- Show why the resource is recommended and what lesson it supports.
- Display last-verified date and review status clearly.
- Allow add, edit, replace, archive, mark broken, mark outdated, and re-verify.

### 3.7 Quests and projects
- Provide list and board views for Not started, In progress, Blocked, Needs review, and Completed.
- Show priority, estimate, due date, linked lesson, acceptance criteria, and evidence state.
- Large portfolio work can be grouped as an Expedition/project with milestones.

### 3.8 Growth Stats
- Learning time by week and journey.
- Tasks completed and assessments passed.
- Skill proficiency levels with underlying evidence.
- Mastery versus completion.
- Streak and achievement history, if enabled.
- Resource freshness summary.
- Every chart has a plain-language text summary.

### 3.9 Mentor Desk
- Review a selected lesson, task, project, or skill.
- Present an evidence-based rubric with explicit scoring descriptions.
- Show strengths, gaps, and next actions.
- Clearly distinguish self-review, human review, and external tool review.

### 3.10 Content editor
- Support nested creation without forcing the user out of context.
- Include validation and inline help.
- Provide save state, cancel, duplicate, archive, reorder, and delete.
- Warn about child records, evidence, history, and linked resources before destructive actions.

## 4. Interaction patterns

- Use clear labels and visible save states.
- Every user action that changes data must persist or show a recoverable error.
- Use undo for reversible operations where practical.
- Provide keyboard-accessible alternatives to drag-and-drop.
- Avoid hidden hover-only actions.
- Explain recommendations and calculated progress.
- Show loading, success, error, empty, and offline/local-storage states.
- Do not use confetti or motion for every minor action; reserve celebration for meaningful milestones and make it skippable.

## 5. Responsive behaviour

- **Desktop:** Persistent sidebar, top context area, spacious main workspace.
- **Tablet:** Collapsible sidebar and flexible one/two-column layout.
- **Mobile:** Compact navigation drawer or bottom navigation, one-column layout, touch-friendly controls, and simplified charts.
- Tables should become stacked rows or use a clearly indicated horizontal scroll region.

## 6. Accessibility

Target WCAG 2.2 AA where practical:
- Semantic headings and landmarks.
- Keyboard navigation for all core workflows.
- Visible focus states.
- Labels and accessible validation messages.
- Do not use colour alone to communicate state.
- Contrast for text, icons, controls, and progress indicators.
- Reduced-motion support.
- Accessible summaries for charts.
- Screen-reader announcements for save states, timers, and progress changes.

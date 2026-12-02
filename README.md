# Skillora

**Product category:** Personal Learning & Skill Development Platform  
**Product type:** Role-agnostic, single-user learning workspace  
**Brand personality:** Playful, ambitious, encouraging, intelligent, and professionally grounded  
**Primary tagline:** Your next level starts here.  
**Supporting line:** Learn. Practice. Master.

Skillora helps a learner turn career goals into structured learning journeys, practical work, evidence-based mastery, and measurable progress. It can support any role or subject: Data Engineering is the initial preloaded journey, not the identity or limit of the product.

## 1. Product principles

1. **Role-agnostic by design.** Users can create any role, learning path, course, subject, or skill without code changes.
2. **Structured but flexible.** Support roles, paths, courses, modules, lessons, tasks, resources, assessments, and projects. Users can add, edit, archive, reorder, duplicate, and reorganize their content.
3. **Evidence over checkboxes.** Distinguish exposure, practice, completion, assessment, and demonstrated mastery.
4. **Practical learning first.** Lessons should connect concepts to exercises, assignments, projects, interview questions, and real-world scenarios.
5. **Fresh, trustworthy resources.** Resource records include provenance, access type, difficulty, verification state, and last-checked date.
6. **Supportive but strict mentor experience.** Feedback should be clear, constructive, and evidence-based. The app must not claim a human mentor reviewed work unless a human review is recorded.
7. **Useful gamification.** XP and rewards should reinforce meaningful learning, not passive video watching or time spent alone.
8. **Learner owns the data.** First release is local-first and includes complete backup and restore.
9. **Accessible and calm.** Playful visual details must not reduce readability, accessibility, or focus.

## 2. Documentation map

| File | Purpose |
|---|---|
| `docs/00_BRAND_IDENTITY.md` | Skillora brand, voice, logo direction, palette, typography, and naming |
| `docs/01_PRODUCT_BRIEF.md` | Vision, user, goals, scope, and success measures |
| `docs/02_REQUIREMENTS.md` | Functional and non-functional requirements |
| `docs/03_UX_UI_SPEC.md` | Navigation, screens, interaction, accessibility, and responsive behaviour |
| `docs/04_ARCHITECTURE.md` | Recommended stack, application structure, and engineering boundaries |
| `docs/05_DATA_MODEL.md` | Entities, relationships, progress rules, and persistence |
| `docs/06_FEATURE_SPECS.md` | Feature behaviour and acceptance criteria |
| `docs/07_CONTENT_AND_RESOURCE_GUIDE.md` | Curriculum structure and resource quality standards |
| `docs/08_GAMIFICATION_AND_MENTOR.md` | XP, ranks, badges, streaks, challenges, and mentor review |
| `docs/09_IMPLEMENTATION_ROADMAP.md` | Delivery phases, dependencies, and milestones |
| `docs/10_TEST_STRATEGY.md` | Unit, integration, accessibility, and end-to-end testing |
| `docs/11_SECURITY_PRIVACY.md` | Local data, link safety, privacy, and future sync safeguards |
| `docs/12_DEPLOYMENT_BACKUP.md` | Local development, hosting, export, and restore |
| `docs/13_DEFINITION_OF_DONE.md` | Release acceptance checklist |
| `docs/14_ARCHITECTURE_DECISIONS.md` | Accepted decisions and deferred choices |
| `docs/15_STARTER_CURRICULUM.md` | Initial Data Engineering journey and seed-content guidance |

## 3. Recommended technology stack

- React + TypeScript + Vite
- Tailwind CSS for styling
- React Router for navigation
- Dexie.js over IndexedDB for local-first persistence and schema migrations
- Zod for form and import validation
- Recharts for analytics
- Lucide icons
- Vitest + React Testing Library for unit and component tests
- Playwright for end-to-end tests
- ESLint + Prettier for code quality

Use maintained stable releases at implementation time and commit the package lockfile. Keep domain logic independent of React and the persistence implementation so cloud synchronization can be added later without rewriting the product.

## 4. Suggested repository structure

```text
Skillora/
├── README.md
├── docs/
│   ├── 00_BRAND_IDENTITY.md
│   ├── 01_PRODUCT_BRIEF.md
│   ├── 02_REQUIREMENTS.md
│   ├── 03_UX_UI_SPEC.md
│   ├── 04_ARCHITECTURE.md
│   ├── 05_DATA_MODEL.md
│   ├── 06_FEATURE_SPECS.md
│   ├── 07_CONTENT_AND_RESOURCE_GUIDE.md
│   ├── 08_GAMIFICATION_AND_MENTOR.md
│   ├── 09_IMPLEMENTATION_ROADMAP.md
│   ├── 10_TEST_STRATEGY.md
│   ├── 11_SECURITY_PRIVACY.md
│   ├── 12_DEPLOYMENT_BACKUP.md
│   ├── 13_DEFINITION_OF_DONE.md
│   ├── 14_ARCHITECTURE_DECISIONS.md
│   └── 15_STARTER_CURRICULUM.md
└── app/                         # Application source created during implementation
```

## 5. First-release boundary

Deliver a responsive single-user application with local persistence, Skillora brand styling, role-agnostic content management, a seeded Data Engineering journey, curated resource records, lesson/task tracking, study sessions, personal notes, assessments, evidence capture, mentor-style self-review, modest gamification, analytics, and JSON backup/restore.

Authentication, multi-user collaboration, public course marketplace, AI-generated grading, push notifications, automatic web-resource crawling, and cross-device cloud sync are future enhancements. Do not imply these exist in the first release.

## 6. Development order

1. Establish design tokens, application shell, navigation, and responsive layouts.
2. Build the domain model, IndexedDB schema, migrations, and repository layer.
3. Implement editable roles, learning paths, courses, modules, lessons, tasks, and resources.
4. Implement learning progress, study sessions, notes, evidence, and assessments.
5. Add Skillora mentor review, XP, ranks, badges, and growth analytics.
6. Seed the first Data Engineering journey and verify its resources.
7. Complete accessibility, backup/restore, testing, and deployment.

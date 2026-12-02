# 14 — Architecture Decisions

## ADR-001: Role-agnostic product model

**Status:** Accepted  
**Decision:** Roles, journeys, courses, and subjects are user-created content.  
**Reason:** Skillora must support multiple current and future career goals.  
**Consequence:** No role-specific navigation, database tables, or business rules may be hard-coded into the core product.

## ADR-002: Local-first first release

**Status:** Accepted  
**Decision:** Use IndexedDB through Dexie.js and versioned JSON export/restore.  
**Reason:** Fast single-user delivery, offline-friendly use, and no mandatory backend or subscription.  
**Consequence:** Browser data may be lost if site storage is cleared; backup UX is P0. Cloud sync is deferred.

## ADR-003: Curriculum separated from learner activity

**Status:** Accepted  
**Decision:** Store reusable content definitions separately from progress, sessions, reviews, evidence, and assessment attempts.  
**Reason:** Editing or moving a lesson should not erase learner history.  
**Consequence:** Reparenting and deletion require transactions and history-safe rules.

## ADR-004: Mastery requires evidence

**Status:** Accepted  
**Decision:** Completion and mastery are separate states.  
**Reason:** Opening a lesson or watching a video does not demonstrate capability.  
**Consequence:** Mastery rules may require assessments, project evidence, or a review rubric.

## ADR-005: Resource freshness is explicit

**Status:** Accepted  
**Decision:** Each curated resource stores verification status and a last-checked date.  
**Reason:** Technical material changes and should not be called current without a check.  
**Consequence:** Initial verification is manual; automatic crawling is deferred.

## ADR-006: Gamification rewards meaningful progress

**Status:** Accepted  
**Decision:** Use an immutable XP ledger and idempotency keys; reward practice and demonstrated outcomes rather than passive consumption.  
**Reason:** Avoid reward farming and misleading progression.  
**Consequence:** Gamification requires tested eligibility rules and user controls.

## ADR-007: Skillora brand direction

**Status:** Accepted  
**Decision:** Use the Skillora name with a playful, gamified, professional SaaS identity. The primary palette is Midnight Navy, Skillora Purple, Achievement Lime, Sky Blue, Quest Amber, and Cloud White.  
**Reason:** The product should feel motivating and modern without looking childish or being tied to one role.  
**Consequence:** The UI must centralize brand tokens and follow `00_BRAND_IDENTITY.md`.

## Deferred decisions

1. Whether to add a built-in quiz authoring tool or begin with simple quizzes and external assessment links.
2. Whether cloud sync should use Supabase or another provider.
3. Whether to add calendar integrations and reminders.
4. Whether to add optional AI-assisted resource discovery or review feedback.
5. Whether to support external course import standards such as SCORM or LTI.

Do not block the first release on deferred choices. Select the simplest maintainable approach and record any new decision here.


## ADR-008 — Firebase Auth, Firestore Cloud Persistence & GCP Cloud Run

- **Status:** Accepted
- **Replaces / Extends:** ADR-002 (Local-first single-user only)
- **Decision:** Use **Firebase Authentication** (Email/Password + Google Sign-In) and **Cloud Firestore** for multi-user cloud persistence, paired with **Google Cloud Run** (`Dockerfile` + Nginx) for hosting the Vite SPA.
- **Data Ownership & Privacy:**
  - Personal workspace data and cloud backups are stored under `/users/{uid}/...` and enforced server-side via `firestore.rules` (`request.auth != null && request.auth.uid == userId`).
  - Public curated career roadmaps/courses live in `/publicCatalog/{docId}` (read-only for learners; admin-only writes) and link out to external URLs without copying third-party course content.
  - Local IndexedDB (`skillora-db`) remains supported for guest/offline mode and as the source for one-click cloud backup/restore.
  - Account deletion and full JSON export remain user-controlled.

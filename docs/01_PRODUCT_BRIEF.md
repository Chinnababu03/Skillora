# 01 — Product Brief

## 1. Product vision

Skillora is a personal learning and skill-development workspace that turns goals into structured, practical, measurable learning journeys. It supports multiple current and future roles without making any one profession the product's identity.

## 2. Primary user

A working professional or motivated learner who wants to transition roles, deepen technical expertise, prepare for certifications, or learn a new subject while balancing other responsibilities.

### Initial learner context for seeded content

The first preloaded journey is Data Engineering with GCP as the primary cloud platform. Its initial learner profile is based on:
- Approximately five years of software/operations-support experience.
- Existing exposure to SQL, Python, GCP, monitoring, and CI/CD.
- Familiarity with BigQuery, Cloud Storage, Cloud Monitoring, and Cloud Logging.
- Basic Linux and Terraform knowledge.
- Beginner-to-intermediate knowledge of dedicated Data Engineering concepts.

These are editable profile and starter-content values, not assumptions embedded in application logic. The user must be able to add other roles, goals, and learning paths.

## 3. Problems to solve

- Learning content is scattered across bookmarks, documents, courses, and repositories.
- Learners often consume tutorials without practising or checking understanding.
- It is difficult to know what to study next or which prerequisites are missing.
- Progress indicators often measure content completion rather than capability.
- Resource freshness and quality are hard to remember.
- Personal learning plans need to change as goals, work, and available time change.

## 4. Product goals

1. Make the next useful learning action obvious.
2. Organize a goal into roles, journeys, courses, stages, lessons, and actionable quests.
3. Attach relevant learning resources to the exact content they support.
4. Track study time, confidence, progress, assessment outcomes, notes, and evidence.
5. Encourage hands-on application and independent explanation.
6. Provide clear mentor-style feedback and next steps.
7. Make all learning content editable and reusable.
8. Preserve learner data with complete backup and restore.
9. Use gamification to motivate consistent, meaningful practice without creating pressure.

## 5. Non-goals for the first release

- Public course marketplace or user-generated public content platform.
- Multi-user classrooms, cohorts, chat, social feeds, or leaderboards.
- Video hosting or course streaming infrastructure.
- Full learning-content authoring suite with SCORM/LTI support.
- Automatic claims of employability or job readiness.
- AI grading or AI mentor responses unless a separately scoped and tested integration is implemented.
- Mandatory paid accounts, subscriptions, or external services.
- Automatic crawling and validation of every external learning resource.

## 6. Success measures

- A learner can identify the next recommended task and understand why it is recommended.
- A learner can create a new role and learning path without code changes.
- A learner can add a standalone course, module, lesson, task, and resource.
- Lesson completion and mastery remain distinct.
- A learner can attach evidence to practical work and record assessment outcomes.
- Resource records show whether they are verified and when they were last checked.
- Export and restore preserve all user-created content and relationships.
- The interface remains usable on desktop, tablet, and mobile.

## 7. Product principles

- Role-agnostic by design.
- Evidence over checkbox completion.
- Practical application over passive consumption.
- Clear prerequisites and honest progress.
- User-controlled content and data.
- Accessible, calm, playful visual design.
- Local-first for the first release, with a clean seam for future cloud sync.

## 8. Definitions

- **Role:** Career destination or learning context, e.g. Data Engineer or Cloud Engineer.
- **Journey / learning path:** Ordered plan toward a goal; may be linked to one or several roles or remain independent.
- **Course:** Coherent subject or body of learning.
- **Stage / module:** Section of a course.
- **Lesson:** Focused learning unit with objectives and resources.
- **Quest / task:** Actionable checkpoint, practice activity, assignment, or deliverable.
- **Resource:** URL or reference used to learn or practise.
- **Evidence:** Note, repository URL, commit, test result, file reference, or other proof of work.
- **Assessment:** Quiz, practical evaluation, oral explanation, or self-check with recorded outcome.
- **Mastery:** Status awarded through configured evidence and assessment criteria, not merely opening a lesson.

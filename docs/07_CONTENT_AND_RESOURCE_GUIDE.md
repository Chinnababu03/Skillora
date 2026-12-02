# 07 — Learning Content and Resource Guide

## 1. Content design principle

Every learning journey should help the learner move from a goal to concepts, guided practice, independent application, assessment, and demonstrated capability. Do not build a catalogue of links without a learning sequence.

## 2. Recommended content hierarchy

```text
Role (optional)
└── Learning Journey
    ├── Journey milestones
    └── Course(s)
        └── Stage / Module
            └── Lesson
                ├── Objectives
                ├── Primary resource
                ├── Supporting resources
                ├── Key concepts
                ├── Quests / tasks
                ├── Practice exercise
                ├── Assessment / explanation prompts
                ├── Evidence requirements
                └── Mastery criteria
```

A course may also be standalone. A user can add content at any supported level without following the entire hierarchy.

## 3. Lesson template

Every substantial lesson should define:

1. **Why it matters:** Practical or career context.
2. **Prerequisites:** Knowledge needed before starting.
3. **Learning objectives:** Observable outcomes, preferably using action verbs.
4. **Concept explanation:** Beginner-accessible explanation, progressing to deeper detail.
5. **Primary resource:** Best starting point for this lesson.
6. **Official reference:** Authoritative documentation where available.
7. **Hands-on practice:** A task the learner must perform.
8. **Independent challenge:** A problem without a step-by-step answer.
9. **Interview/application questions:** Explain, compare, debug, or design prompts.
10. **Evidence:** What the learner should save or link.
11. **Mastery criteria:** What successful independent performance looks like.
12. **Estimated effort:** Separate concept, practice, and assessment estimates where practical.

## 4. Resource selection standards

Prioritize:
- Official documentation from the technology owner.
- Maintained, current learning material with a clear author or provider.
- Hands-on labs, sandboxes, datasets, and runnable examples.
- Beginner-friendly explanations before advanced references.
- Free resources when quality is comparable; clearly label paid options.
- Material that teaches durable concepts rather than only one version-specific interface.

Do not choose a resource solely because it is popular or highly ranked in search results.

## 5. Resource metadata

Each resource should include:
- Title and URL.
- Provider/author.
- Resource type.
- Access type: free, paid, freemium, or unknown.
- Difficulty and language.
- Short description.
- Why it is recommended and which objective it supports.
- Verification status.
- Last-verified date and optional review-after date.
- Optional estimated duration.

## 6. Freshness and verification

- Official documentation is preferred for product behaviour and API details.
- Version-sensitive material must state the relevant version or date where possible.
- A resource is not labelled current unless someone has checked it.
- Keep unverified resources visibly marked.
- Re-check resources before a curriculum refresh and whenever a user reports a broken/outdated link.
- The first release records verification dates manually; automatic link crawling is out of scope.

## 7. Beginner-to-advanced progression

For new subjects, structure learning as:
- **Foundation:** Vocabulary, mental models, setup, and simple examples.
- **Guided practice:** Small exercises with hints and expected outcomes.
- **Applied practice:** Independent tasks on realistic data or scenarios.
- **Production concepts:** Reliability, cost, performance, security, and debugging.
- **Mastery:** A project or assessment requiring independent explanation and implementation.

## 8. Starter Data Engineering journey

The first seeded journey should be tailored to the initial learner context described in the Product Brief. It should cover SQL, Python, data modeling, ETL/ELT, orchestration, Spark, GCP, DataOps, observability, and an end-to-end portfolio project. See `15_STARTER_CURRICULUM.md`.

The starter journey is editable content, not a special application mode. Users must be able to duplicate it, change its duration, add courses, remove lessons, or create a different journey.

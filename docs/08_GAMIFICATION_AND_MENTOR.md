# 08 — Gamification and Mentor System

## 1. Purpose

Gamification should make consistent, meaningful practice satisfying. Mentor features should make progress honest and actionable. Neither system should create anxiety, shame, or false claims of expertise.

## 2. Learning loop

**Learn → Practice → Master → Level Up**

- Learn: understand concepts and use recommended resources.
- Practice: complete a task or challenge independently.
- Master: demonstrate the configured learning outcomes with evidence.
- Level Up: receive an XP reward, badge, or rank progression for meaningful work.

## 3. XP policy

Initial XP values are configurable examples and should be validated through usability testing:

| Action | Suggested XP | Conditions |
|---|---:|---|
| Complete a lesson self-check | 5 | Self-check saved; once per lesson revision |
| Complete a practice quest | 15 | Required acceptance criteria met |
| Pass a knowledge challenge | 15 | Passing threshold achieved |
| Submit useful project evidence | 20 | Evidence attached and task accepted |
| Complete a milestone | 30 | All required milestone criteria met |
| Demonstrate lesson mastery | 30 | Mastery rule satisfied |
| Complete a capstone/expedition | 60 | Project rubric passed and evidence saved |

Rules:
- Do not award substantial XP for video views, opening a resource, or elapsed time alone.
- Use an immutable XP transaction ledger with an idempotency key.
- Do not award the same completion reward repeatedly unless the task has intentionally been reset as a new revision.
- Make reward criteria visible.
- XP is motivational feedback, not a measurement of professional worth or job readiness.

## 4. Ranks

Suggested progression labels:
1. Starter
2. Explorer
3. Builder
4. Practitioner
5. Specialist
6. Mentor

Rank thresholds are configurable. The label “Mentor” is an aspirational rank only and must not imply that the user is qualified to mentor others professionally.

## 5. Badges

Badge categories may include:
- Consistency: completed planned learning sessions over time.
- Practice: solved a set of practical quests.
- Mastery: passed a defined assessment.
- Builder: completed a project milestone or capstone.
- Debugger: diagnosed and documented a realistic failure.
- Explorer: completed a first journey or tried a new skill category.

Every badge definition must include an explicit criterion and evidence source. Avoid awarding badges for passive time.

## 6. Streaks and weekly quests

- A streak represents days on which the user completes a meaningful learning action.
- Offer rest-day or flexible weekly-goal settings.
- Do not remove XP or badges when a streak ends.
- Weekly quests should be achievable and adjustable to the user's schedule.
- Do not use guilt-based messages or urgent notifications in the first release.

## 7. Mentor Desk philosophy

The mentor experience should feel like a supportive but strict senior practitioner. It should challenge assumptions and ask for evidence, while explaining what to improve.

### Review dimensions
- Conceptual understanding.
- Technical correctness.
- Edge cases and failure handling.
- Code/data quality and maintainability.
- Performance and cost awareness.
- Troubleshooting and observability.
- Communication and ability to explain trade-offs.

### Review outcome format
- What is demonstrated well.
- What is incomplete or incorrect.
- Which edge cases were missed.
- What evidence is needed.
- Specific next actions.
- Whether the configured mastery criteria are met.

### Reviewer identity
Each review records `self`, `human`, or `external-tool`. Never label a self-assessment as a mentor review. Do not claim a real 20+ year industry expert has reviewed a submission unless a real human reviewer has actually done so.

## 8. Mastery rubric

Use a transparent four-level rubric:

| Level | Meaning |
|---|---|
| 0 — Not demonstrated | Learner cannot yet explain or apply the concept |
| 1 — Recognizes | Can identify terms or follow a guided example |
| 2 — Applies with support | Can complete a familiar task with hints or references |
| 3 — Applies independently | Can solve a realistic task, explain decisions, and handle common edge cases |
| 4 — Transfers and improves | Can adapt the skill to a new scenario, compare trade-offs, and improve the solution |

A lesson may require level 3 or 4 for mastery. The threshold should depend on the skill and must be visible to the learner.

## 9. Gamification preferences

Provide at least:
- Full experience: XP, ranks, badges, streaks, and milestone celebrations.
- Minimal: progress and badges, fewer animations and prompts.
- Off: no XP or streak UI; retain core progress and assessment features.

Respect reduced-motion and accessibility settings regardless of mode.

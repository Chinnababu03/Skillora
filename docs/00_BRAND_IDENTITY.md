# 00 — Skillora Brand Identity

## 1. Brand definition

- **Name:** Skillora
- **Pronunciation:** skil-OR-ah
- **Category:** Personal Learning & Skill Development Platform
- **Primary tagline:** Your next level starts here.
- **Supporting line:** Learn. Practice. Master.
- **Brand promise:** Turn learning intentions into practical skills and visible progress.
- **Brand personality:** Playful, ambitious, encouraging, intelligent, and professionally grounded.

Skillora is a role-agnostic product. It must never be branded or described as a Data Engineering-only application. Users may create journeys for technology roles, business skills, certifications, hobbies, or any other learning goal.

## 2. Positioning

Skillora is a personal learning workspace for people who want more than a list of courses. It helps them decide what to learn, find suitable resources, practise deliberately, build evidence, assess their understanding, and see their progress over time.

**Positioning statement:** For ambitious learners and working professionals, Skillora turns career and personal development goals into structured, practical learning journeys with clear milestones and evidence-based mastery.

## 3. Messaging hierarchy

- **Primary tagline:** Your next level starts here.
- **Product descriptor:** A personal space to plan, practise, and master new skills.
- **Core loop:** Learn → Practice → Master → Level Up.
- **Landing-page headline:** Stop collecting courses. Start building skills.
- **Landing-page support copy:** Organize your learning, practise real-world skills, track your progress, and grow into your next role.

## 4. Visual identity

### Colour tokens

| Token | Hex | Usage |
|---|---|---|
| Midnight Navy | `#17233D` | Dark surfaces, navigation, high-contrast brand panels |
| Skillora Purple | `#705CFF` | Primary actions, active navigation, primary progress indicators |
| Achievement Lime | `#B9F36A` | XP, completed milestones, achievement accents |
| Sky Blue | `#5CC8FF` | Information, resource accents, secondary data series |
| Quest Amber | `#FFB454` | Challenges, attention states, milestone highlights |
| Cloud White | `#F4F6FB` | Light-mode background and neutral surface |

Use neutral text and surface tokens in addition to the palette. Do not use all accent colours at equal intensity on one screen. Purple is the primary interaction colour; lime is a reward/achievement accent. Ensure contrast meets WCAG 2.2 AA for text and controls.

### Suggested semantic tokens

- `--color-bg`: Cloud White in light mode; deep navy-tinted neutral in dark mode.
- `--color-surface`: white/light neutral in light mode; raised navy surface in dark mode.
- `--color-text`: dark navy in light mode; near-white in dark mode.
- `--color-primary`: Skillora Purple.
- `--color-success`: accessible green derived from Achievement Lime, with dark text where needed.
- `--color-info`: Sky Blue with accessible foreground.
- `--color-warning`: Quest Amber with accessible foreground.
- `--color-border`: subtle neutral border appropriate to the theme.

Do not rely on raw palette colours alone for semantic status. Pair colour with text, iconography, and accessible labels.

## 5. Typography

- **Headings:** Manrope, with bold or extra-bold weights for display headings.
- **Body and interface:** Inter, prioritizing readability and compact UI clarity.
- **Code and technical labels:** JetBrains Mono.

Use a clear type scale. Avoid oversized editorial headings inside dense data tables, lesson workspaces, and multi-column layouts.

## 6. Logo direction

Create a distinctive lowercase `skillora` wordmark paired with a compact symbol. Recommended symbol concept: a stylized letter `S` formed from a rising sequence of steps or a curved learning path, ending in a small upward arrow or spark. The symbol should suggest skill-building and progression without locking the identity to mountains, a single career, or one technology.

Required variants:
- Full horizontal logo: symbol + lowercase wordmark.
- Compact mark: symbol only.
- Favicon/app icon: simplified symbol in a rounded square.
- Monochrome versions for low-colour contexts.

Do not use emoji as the production logo. The final vector artwork should be recreated as editable SVG during visual implementation.

## 7. Brand voice

Skillora speaks like a supportive, experienced technical coach: clear, direct, constructive, and encouraging. It can be playful in short reward messages, but must stay respectful and technically accurate.

Voice rules:
- Encourage effort without pretending every result is excellent.
- Explain what is missing and how to improve.
- Praise evidence, problem-solving, consistency, and reflection rather than passive consumption.
- Avoid childish language, exaggerated hype, guilt, shame, or manipulative urgency.
- Do not claim a real senior mentor reviewed work unless a human review record exists.

Example mentor message:

> You completed the concept review. Next, solve the exercise without checking the solution. Mastery requires independent application, not just recognition.

## 8. Product vocabulary

Use approachable game-inspired labels as a light layer over conventional data concepts:

| Standard function | Skillora UI label |
|---|---|
| Dashboard | Home Base |
| Learning paths | Journeys |
| Modules | Stages |
| Lessons | Lessons |
| Tasks and assignments | Quests |
| Assessments | Challenges |
| Portfolio projects | Expeditions |
| Resources | Resource Vault |
| Achievements | Badges |
| Analytics | Growth Stats |
| Review and feedback | Mentor Desk |

Keep standard terminology visible where clarity matters. Internally, database entities and code should use conventional names such as `learningPath`, `module`, `lesson`, `task`, and `assessment`.

## 9. Gamification design principles

- Rewards should recognize meaningful learning outcomes.
- A video view or elapsed time alone must not award substantial XP.
- XP rules must be transparent and configurable.
- Streaks should encourage routine without punishing rest, illness, or busy weeks.
- Badges must describe a specific accomplishment and its criteria.
- Rank and XP must never be presented as professional certification or proof of job readiness.
- Provide a reduced-gamification setting for users who prefer a quieter experience.

## 10. Brand consistency checklist

- [ ] Product name is Skillora in the UI, README, metadata, and app title.
- [ ] Primary tagline is consistent.
- [ ] Colour and typography tokens are centralized.
- [ ] Logo uses the approved rising `S` / skill progression concept.
- [ ] Gamification is playful but restrained.
- [ ] Role-agnostic messaging is used throughout.
- [ ] Mentor language is constructive, honest, and evidence-based.

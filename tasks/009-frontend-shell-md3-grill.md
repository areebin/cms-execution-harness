# Task 009 — Frontend Admin Shell MD3 Grill

## Mission

Create the minimal Admin SPA shell using Material Design 3 principles, predictable navigation, and reactive state boundaries.

## Source of Truth

- `03-DESIGN.md` for Material Design 3, layout, navigation, accessibility, loading/error states.
- `04-ARCH.md §5` for Reactive Architecture and side-effect isolation.
- `09-ONBOARDING.md` for expected frontend stack.

## Scope

### In Scope

- `cms-web` project foundation if absent.
- Admin layout shell with navigation placeholders for Dashboard, Content, Media, Users, Audit.
- Design token/theme setup placeholder aligned with MD3.
- Basic route structure.
- Tests for shell rendering and navigation presence.

### Out of Scope

- Full content editor.
- Auth API integration.
- Real design polish beyond shell.
- Public website design.

## Grill Me Before Coding

1. Are components declarative and receiving data through props/hooks rather than direct side effects?
2. Are raw hex colors avoided in favor of design tokens/theme roles?
3. Are loading, empty, and error states planned, not forgotten?
4. Does the shell support keyboard navigation and accessible labels?
5. Are HTTP calls isolated in API gateway functions, not components?
6. Are you building screens beyond shell scope? If yes, split task.
7. Does the route map match MVP modules?

## Red Phase

Write failing frontend tests that expect the admin shell and navigation landmarks.

## Green Phase

Implement minimal shell and route placeholders.

## Refactor Phase

Extract layout primitives without adding feature behavior.

## Sensors

```bash
python harness/runner.py run static
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Admin shell renders with accessible navigation.
- No component directly calls `fetch`, `localStorage`, or timers.
- MD3 theme/token approach is established.
- Tests cover shell behavior.

---

## Universal Stop Conditions

Stop and report before continuing when any of these happen:

- A required harness gate fails twice with the same root cause.
- You need to change architecture, dependency direction, or repo layout.
- You need to weaken, delete, or bypass a test to pass.
- You see secrets, production credentials, destructive data operations, or unsafe shell commands.
- The task has grown beyond one behavior slice.

## Evidence to Attach in Final Agent Report

- Changed files list.
- Failing test added first, then passing result.
- Harness command output summary.
- Any skipped sensors with reason.
- Updated `BUG-KNOWLEDGE-BASE.md` entry if a new failure mode was discovered.

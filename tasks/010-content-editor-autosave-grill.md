# Task 010 — Content Editor Autosave Grill

## Mission

Implement the content editor autosave behavior as an isolated reactive stream with visible saving/saved/error states.

## Source of Truth

- `03-DESIGN.md` for rich text editor UX, feedback states, and safety by default.
- `04-ARCH.md §5.4–§5.5` for autosave stream, unidirectional flow, and side-effect isolation.
- `06-TEST-STRATEGY.md` for frontend pure logic and stream tests.

## Scope

### In Scope

- Autosave stream/function with debounce and cancellation semantics.
- API gateway seam for content update.
- Unit/marble tests for dirty/valid form, debounce, success, error.
- UI status indicator placeholder.

### Out of Scope

- Full rich text editor feature set.
- Media embedding.
- Version history UI.
- Real backend integration unless API client already exists.

## Grill Me Before Coding

1. Is autosave modeled outside the React component as a stream/effect?
2. Does invalid or clean form data skip autosave?
3. Does a newer edit cancel an older in-flight save where appropriate?
4. Can the UI show `Saving`, `Saved`, and `Error` states?
5. Are timers testable without real sleeps?
6. Does the component avoid direct `setTimeout` or `fetch`?
7. What race condition could corrupt content, and which test catches it?

## Red Phase

Write failing tests for debounce, skip invalid, success state, error state, and cancellation.

## Green Phase

Implement minimal stream/effect and status rendering.

## Refactor Phase

Keep API calls in gateway and stream logic in `features/content/streams`.

## Sensors

```bash
python harness/runner.py run static
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Autosave logic is tested without sleeping.
- Components do not directly perform side effects.
- Status states are visible and accessible.
- Stream behavior does not mutate state directly.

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

# Task 014 — E2E Critical Path Grill

## Mission

Create the first critical-path E2E smoke flow: login → create draft → submit/review/publish → verify public API can read published content.

## Source of Truth

- `02-Software-Requirements-Specification.md §11` for acceptance criteria and traceability.
- `06-TEST-STRATEGY.md` for E2E scope and critical-path coverage.
- `05-METRICS.md` for 100% critical path expectation.

## Scope

### In Scope

- One Playwright or equivalent smoke scenario.
- Test data setup/teardown strategy for local/staging.
- Verify public API does not expose draft before publish.
- Verify published content is visible after publish.

### Out of Scope

- Exhaustive UI tests for every screen.
- Load testing.
- Visual regression.
- Production data tests.

## Grill Me Before Coding

1. What makes this a critical path instead of a broad regression suite?
2. Does the test prove draft content is hidden before publish?
3. Does the test prove published content is visible through public API after publish?
4. Is test data isolated and repeatable?
5. Does the test avoid sleeps and wait on real conditions?
6. Can this test run locally without production credentials?
7. What lower-level tests already cover details so E2E stays small?

## Red Phase

Add the E2E test in pending/failing form against the intended local environment.

## Green Phase

Implement minimal app/API support or test setup needed to pass if prior tasks already provide behavior.

## Refactor Phase

Move repeated login/setup helpers into E2E support utilities.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run all
```

## Definition of Done

- Critical-path E2E exists and is deterministic.
- Draft is not publicly visible before publish.
- Published content is publicly visible after publish.
- Test does not depend on production systems.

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

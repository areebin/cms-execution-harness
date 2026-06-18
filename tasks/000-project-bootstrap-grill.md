# Task 000 — Project Bootstrap Grill

## Mission

Verify that the repository is safe and ready for execution-harness-driven development before any production code is created.

## Source of Truth

- `09-ONBOARDING.md` for expected repo layout and developer setup.
- `05-METRICS.md` for the idea that quality gates are enforced, not aspirational.
- `08-GIT-WORKFLOW.md` for small branches and releasable `main` discipline.

## Scope

### In Scope

- Confirm required docs exist.
- Confirm `cms-api/`, `cms-web/`, and `cms-infra/` are present or intentionally absent.
- Run harness preflight and all suites.
- Confirm missing source repos are reported as `SKIP`, not hidden.

### Out of Scope

- Creating backend/frontend/infra source code.
- Installing dependencies for repos that do not exist yet.
- Editing requirements, architecture, or metrics documents.

## Grill Me Before Coding

1. Are all nine authoritative docs present under `cms-docs/` or root?
2. Are missing source repos reported transparently as `SKIP`?
3. Are there any secrets in docs or harness files?
4. Does the harness block unsafe commands before executing them?
5. What evidence proves the harness ran and generated reports?
6. Are you tempted to create code just to make sensors pass? If yes, stop.
7. Is the repo state understandable to a new agent from the generated report?

## Steps

1. Run `python harness/runner.py doctor`.
2. Run `python harness/runner.py run preflight`.
3. Run `python harness/runner.py run all`.
4. Open `harness/reports/latest.md` and verify PASS/SKIP/FAIL reasons are explicit.
5. If a failure appears, update `BUG-KNOWLEDGE-BASE.md` only after identifying root cause.

## Sensors

```bash
python harness/runner.py doctor
python harness/runner.py run preflight
python harness/runner.py run all
```

## Definition of Done

- `harness/reports/latest.md` exists.
- Required docs pass.
- Secret scan passes.
- Architecture scan passes or gives a precise blocker.
- No production code was created by this task.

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

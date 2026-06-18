# Task 013 — CI Quality Gates Grill

## Mission

Ensure pull requests run the execution harness and core quality gates automatically before merge.

## Source of Truth

- `05-METRICS.md` for enforced metrics, TDD, coverage, mutation, and CI gate philosophy.
- `06-TEST-STRATEGY.md` for testing pyramid and deterministic tests.
- `08-GIT-WORKFLOW.md` for PR workflow, small branches, and releasable `main`.

## Scope

### In Scope

- GitHub Actions workflow for `python harness/runner.py run all`.
- PR template requiring requirement IDs, tests, sensors, and risk notes.
- Optional artifact upload of harness reports.
- Clear behavior when source repos are absent vs present.

### Out of Scope

- Full deployment pipeline.
- Production approvals.
- Complex matrix builds unless needed.

## Grill Me Before Coding

1. Does CI fail when required harness gates fail?
2. Are optional missing repos reported as SKIP until source exists?
3. Does the PR template force the author to name requirement IDs and evidence?
4. Are coverage/mutation scripts invoked when available?
5. Is the workflow deterministic and not dependent on local machine state?
6. Are secrets never printed in CI logs?
7. What prevents someone from merging while bypassing harness?

## Red Phase

Create or run a check that fails when the CI workflow or PR template is missing required harness invocation/evidence fields.

## Green Phase

Add/update workflow and PR template.

## Refactor Phase

Keep workflow simple and aligned with local commands.

## Sensors

```bash
python harness/runner.py run preflight
python harness/runner.py run all
```

## Definition of Done

- CI workflow calls the same harness command used locally.
- Harness reports are generated and optionally uploaded.
- PR template asks for requirement ID, test evidence, sensors, and risks.
- No secrets or deployment credentials are required for PR checks.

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

# Task 015 — Release Readiness Grill

## Mission

Create a release-readiness evidence bundle so a CMS MVP release can be assessed without guessing.

## Source of Truth

- `08-GIT-WORKFLOW.md` for release/hotfix workflow and releasable main.
- `05-METRICS.md` for quality gates and waivers.
- `07-OPS-ARCH.md` for deployment, rollback, backup, health, and incident response expectations.

## Scope

### In Scope

- Release checklist markdown.
- Evidence bundle structure under `harness/reports/release/` or `release/`.
- Gate summary: tests, coverage, mutation, architecture, secrets, Docker config.
- Rollback and known-risk section.

### Out of Scope

- Executing production deployment.
- Creating real cloud resources.
- Approving waivers without human signoff.

## Grill Me Before Coding

1. Does the release evidence prove gates passed, or only claim they passed?
2. Are any waivers explicit, time-boxed, and approved?
3. Is rollback documented and tested enough for MVP scale?
4. Is there a backup/restore confidence signal?
5. Are known risks connected to runbooks or bugs?
6. Can a reviewer trace release scope to requirements/tasks?
7. Are you hiding skipped sensors? If yes, stop.

## Red Phase

Create a check or checklist item that fails when release evidence is missing required sections.

## Green Phase

Add the release readiness template and wire report collection if practical.

## Refactor Phase

Keep the release bundle readable and evidence-based.

## Sensors

```bash
python harness/runner.py run all
```

## Definition of Done

- Release readiness template exists.
- Evidence sections are explicit: scope, gates, skips, waivers, risks, rollback.
- No deployment occurs as part of this task.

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

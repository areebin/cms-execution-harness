# CMS MVP Release Readiness Evidence

> Status: **NOT READY** until every pending item below links to immutable evidence and the release owner signs off.

- Version: `<semver>`
- Commit: `<full-git-sha>`
- Release date/window: `<ISO-8601 date and approved window>`
- Release owner: `<name>`
- Decision owner: `<Tech Lead and Product Owner>`

## Release Scope

| Item | Evidence |
| --- | --- |
| Tasks | `tasks/TASK-INDEX.md` entries included in this release |
| Requirements | Requirement IDs and acceptance criteria covered |
| Change summary | Link to release notes or changelog diff |
| Source revision | Signed tag and immutable commit SHA |

## Gate Evidence

Replace `Pending` with the observed result and copy immutable command output into `release/<version>/evidence/`. A status without an evidence link does not pass the release gate.

| Gate | Status | Evidence |
| --- | --- | --- |
| Tests | Pending | Full harness report and E2E output |
| Coverage | Pending | Backend and frontend coverage summaries |
| Mutation | Pending | Mutation report with critical-path score |
| Architecture | Pending | Architecture boundary report |
| Secrets | Pending | Secret-scan report with zero findings |
| Docker configuration | Pending | Compose configuration validation output |

## Skipped Sensors

Record every skipped sensor. Use `None` only when the harness report proves no sensors were skipped.

| Sensor | Reason | Release impact | Owner | Disposition |
| --- | --- | --- | --- | --- |
| None recorded | Verify against the attached harness report | Pending verification | Release owner | Must resolve before approval |

## Waivers

Waivers require Tech Lead approval, tracker evidence, remediation, and an expiry within 30 days. Failing tests, secrets, critical-path coverage, and critical security findings cannot be waived.

| Gate | Reason | Risk | Remediation deadline | Expires | Approver and date | Tracker |
| --- | --- | --- | --- | --- | --- | --- |
| None recorded | — | — | — | — | — | — |

## Known Risks

| Risk | Impact | Owner | Bug or runbook | Release decision |
| --- | --- | --- | --- | --- |
| `<risk or None>` | `<impact>` | `<owner>` | `BUG-KNOWLEDGE-BASE.md` signal or runbook link | `<accept, mitigate, or block>` |

## Rollback Plan

- Previous release/version: `<version>`
- Previous artifact availability verified: `<evidence>`
- Database forward/backward compatibility reviewed: `<evidence>`
- Rollback procedure reviewed against `cms-docs/07-OPS-ARCH.md` section 11.3: `<reviewer/date>`
- Health checks after rollback: `/healthz` and `/readyz`
- Post-rollback smoke test evidence destination: `release/<version>/evidence/rollback-smoke.txt`
- Rollback decision owner: `<name>`

## Backup and Restore

- Latest successful database backup verification: `<timestamp and evidence>`
- Latest media backup verification: `<timestamp and evidence>`
- Latest restore drill: `<date, duration, result, and evidence>`
- Recovery owner: `<name>`
- Restore runbook reviewed: `cms-docs/07-OPS-ARCH.md` section 13

## Approval

- Release owner: `<name/date>`
- Tech Lead: `<name/date>`
- Product Owner: `<name/date>`
- Final decision: `BLOCKED | APPROVED`

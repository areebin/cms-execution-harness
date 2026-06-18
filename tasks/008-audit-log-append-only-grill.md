# Task 008 — Audit Log Append-Only Grill

## Mission

Create the audit event foundation so significant actions can be recorded immutably and listed by authorized users.

## Source of Truth

- `01-Requirements-Specification.md` for traceability objective.
- `02-Software-Requirements-Specification.md §5.7` for audit log requirements.
- `04-ARCH.md §4.5.4` for domain events consumed by audit.

## Scope

### In Scope

- `AuditEvent` value/entity model.
- `RecordAuditEvent` internal port/use case seam.
- `ListAuditEvents` read-only port/use case seam.
- Append-only behavior test at application level.
- Prohibit update/delete methods in audit application surface.

### Out of Scope

- Admin audit UI.
- CSV export unless already in exact SRS requirement selected.
- Real DB permissions.
- Full event subscriber wiring for every module.

## Grill Me Before Coding

1. Which actions must eventually emit audit events?
2. Can audit events be updated or deleted through any application port? Prove no.
3. What actor identity and timestamp are required?
4. Is audit recording decoupled from domain entity internals?
5. If an action fails, should an audit event be written? Define explicitly.
6. Are audit records queryable without exposing mutation APIs?
7. What future DB-level constraint should ops/integration tests verify?

## Red Phase

Write failing tests for append-only recording and read-only listing.

## Green Phase

Implement minimal audit model/use cases using repository port/fake.

## Refactor Phase

Define standard event names without coupling to HTTP routes.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Audit surface supports record/list, not update/delete.
- Events include actor, action, target, timestamp, and metadata seam.
- Tests make append-only intent clear.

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

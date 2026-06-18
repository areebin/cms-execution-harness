# Definition of Done — CMS MVP Harness

A change is complete only when all applicable items are true.

## Product / Requirement

- Requirement ID or task objective is named.
- Acceptance criteria are satisfied.
- User-visible behavior is documented where needed.

## TDD / Tests

- Failing test existed before production implementation.
- Unit tests cover domain/application or pure frontend logic.
- Integration tests cover adapters/contracts where changed.
- E2E/smoke tests cover changed critical flows when applicable.
- Bug fixes include a regression test.

## Architecture

- Backend domain has no framework, HTTP, DB, Prisma, or adapter dependency.
- Backend application has no adapter dependency.
- Frontend feature boundaries are respected.
- Presentational components remain props-only.
- New architectural decisions have ADRs.

## Security

- No secrets committed.
- No `.env` committed except examples/templates.
- Auth/RBAC changes include negative tests.
- Public API only exposes published, non-deleted content.

## Operations

- Docker Compose config validates when infra changed.
- Migrations are versioned and reversible or documented.
- Runbooks are updated for new operational failure modes.
- Health checks/logging/metrics are updated when relevant.

## Harness

- `python harness/runner.py run all` passes, or any external blocker is logged with evidence.
- `harness/reports/latest.md` is reviewed before final response/PR.


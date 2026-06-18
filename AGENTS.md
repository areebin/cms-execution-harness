# AGENTS.md — CMS MVP Coding Agent Contract

You are working inside the CMS MVP repository.

## Mission

Implement the CMS MVP in small, test-driven, architecture-safe slices.

## Non-negotiable rules

1. Do not write production code without a failing test first.
2. Keep backend Hexagonal Architecture boundaries intact.
3. Keep frontend Reactive Architecture boundaries intact.
4. Do not hardcode secrets.
5. Do not edit generated files manually.
6. Do not weaken tests, coverage thresholds, lint rules, or architecture rules to pass a gate.
7. Do not use destructive shell commands.
8. Keep PR-sized changes small; prefer vertical slices.
9. Update docs, ADRs, or runbooks when behavior, architecture, or operations change.
10. Run the harness before saying a task is complete.

## Required work loop

```text
1. Read the task file and relevant docs.
2. Run: python harness/runner.py run preflight
3. Create/confirm a failing test.
4. Implement the smallest code change.
5. Run local sensors.
6. Refactor only while tests are green.
7. Run: python harness/runner.py run all
8. Update BUG-KNOWLEDGE-BASE.md if a new failure mode was discovered.
9. Report changed files, test results, and remaining risks.
```

## Backend architecture guardrails

- `domain/` must not import NestJS, Prisma, HTTP, DB, adapters, or application code.
- `application/` may import domain and ports, but must not import adapters.
- Ports are owned by the application core.
- Adapters implement ports; adapters do not leak third-party types upward.
- Use cases orchestrate; business invariants belong in entities/domain services.
- Cross-module communication must happen through inbound ports or domain events.

## Frontend architecture guardrails

- Use vertical feature slices under `features/<feature>/`.
- `design-system/` must not depend on app/shared/features.
- `shared/` must not import from `features/`.
- Feature A must not import Feature B internals.
- Presentational components receive data via props; they must not call query hooks or stores directly.
- Components must not directly call `fetch`, `localStorage`, or `setTimeout`; use adapters/hooks/streams.

## Quality gates

- Lint, typecheck, unit tests, coverage, architecture checks, secrets scan.
- Backend critical paths: auth, authorization, content lifecycle, public API gating.
- Frontend critical paths: editor publish flow, autosave, auth/session, media upload.

## Definition of Done

A task is done only when:

- Acceptance criteria are met.
- Regression tests exist.
- `python harness/runner.py run all` passes or failures are documented with clear external blockers.
- No architecture boundary violations remain.
- No secrets are committed.
- Documentation/runbooks are updated if needed.


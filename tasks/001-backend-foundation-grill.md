# Task 001 — Backend Foundation Grill

## Mission

Create the minimal `cms-api` backend foundation that can support the prescribed Hexagonal Architecture without implementing business features yet.

## Source of Truth

- `04-ARCH.md §4.1–§4.10` for Hexagonal Architecture, ports/adapters, dependency direction, module layout.
- `02-Software-Requirements-Specification.md §2.4–§2.5` for runtime and implementation constraints.
- `05-METRICS.md §2` for TDD discipline.

## Scope

### In Scope

- Create `cms-api/package.json` and TypeScript/NestJS-ready structure if absent.
- Create root folders for `src/modules`, `src/shared`, `src/composition`, `test/unit`, `test/integration`, `test/e2e`.
- Add scripts expected by harness: `lint`, `typecheck`, `test`, `test:coverage`.
- Add architecture boundary tooling placeholder/config.

### Out of Scope

- Implementing Auth, Users, Content, Media, Audit, Public API behavior.
- Adding database schema or migrations.
- Creating HTTP endpoints.

## Grill Me Before Coding

1. What is the smallest folder structure that proves architecture intent without fake business logic?
2. Can `domain/` exist without importing NestJS, Prisma, HTTP, or external SDKs?
3. Are you creating placeholders that will become dead code? If yes, remove them.
4. Are scripts real enough to fail honestly when implementation is wrong?
5. Will `python harness/runner.py run architecture` detect a future bad import?
6. Did you avoid choosing libraries that conflict with the docs?
7. What will stop you from building Auth inside this foundation task?

## Red Phase

Add or update a structural test or architecture check that fails if `cms-api` has no expected layout.

## Green Phase

Create only the minimal backend scaffold and scripts to satisfy the structural test.

## Refactor Phase

Remove fake placeholders and keep only folders/configs that future tasks will use.

## Sensors

```bash
python harness/runner.py run preflight
python harness/runner.py run static
python harness/runner.py run architecture
```

## Definition of Done

- `cms-api` exists with runnable package scripts.
- Hexagonal root folders exist.
- No business behavior is implemented.
- No domain file imports framework or adapter code.
- Harness static and architecture suites run with clear PASS/SKIP/FAIL evidence.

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

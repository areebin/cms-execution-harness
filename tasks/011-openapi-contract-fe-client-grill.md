# Task 011 — OpenAPI Contract and FE Client Grill

## Mission

Establish the contract between Admin/Public APIs and the frontend by generating or validating OpenAPI and frontend DTO/client types.

## Source of Truth

- `02-Software-Requirements-Specification.md §7` for API specification summary.
- `04-ARCH.md Appendix B` for OpenAPI update and generated FE type expectations.
- `06-TEST-STRATEGY.md` for frontend-backend contract tests.

## Scope

### In Scope

- OpenAPI generation or checked static spec placeholder.
- API client generation command/script.
- FE type generation step.
- Contract test or lint step in harness/package scripts.

### Out of Scope

- Implementing every endpoint.
- Manual hand-written DTO drift.
- Public documentation site.

## Grill Me Before Coding

1. What source generates the OpenAPI spec, code or checked file?
2. How do FE types stay synchronized with backend DTOs?
3. What test fails when backend changes a response shape without regenerating FE types?
4. Are public API DTOs separated from admin/internal DTOs?
5. Is the contract checked in CI?
6. Are generated files committed or regenerated in pipeline? State the rule.
7. Does this task avoid implementing unrelated endpoints?

## Red Phase

Add a failing contract/generation check for missing OpenAPI output or stale FE types.

## Green Phase

Add minimal OpenAPI generation/lint/generation script and client type generation path.

## Refactor Phase

Document the contract workflow in `TOOLING-CONTRACT.md` or a local README.

## Sensors

```bash
python harness/runner.py run static
python harness/runner.py run test
python harness/runner.py run all
```

## Definition of Done

- OpenAPI contract has a repeatable command.
- FE generated types/client have a repeatable command.
- CI/harness can detect stale contract artifacts.
- No hand-written duplicate DTOs are introduced without reason.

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

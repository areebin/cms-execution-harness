# Task 005 — PublishContent Use Case Grill

## Mission

Create the application-layer `PublishContent` use case that loads content/user, checks authorization, invokes domain publish behavior, saves content, and publishes domain events.

## Source of Truth

- `04-ARCH.md §4.3–§4.7` for inbound/outbound ports, use case orchestration, module decomposition, and domain events.
- `02-Software-Requirements-Specification.md §5.3–§5.4` for authorization and content publishing rules.
- `06-TEST-STRATEGY.md` for use-case unit tests with fakes.

## Scope

### In Scope

- `PublishContentUseCase` inbound port.
- `ContentRepository`, `UserRepository`, `DomainEventPublisher`, `Clock`, `TransactionRunner` ports as needed.
- Unit tests with in-memory fakes.
- Authorization check via policy object.
- Save + publish domain events after successful domain publish.

### Out of Scope

- HTTP controller.
- Real database transaction adapter.
- Scheduler and public API cache invalidation.
- UI publish button.

## Grill Me Before Coding

1. Does the use case orchestrate only, with business rules still in domain/policy?
2. What fake ports are needed to test success and failure without real DB?
3. Is authorization checked before mutation and again not assumed from route layer?
4. Are domain events published only after successful save/transaction?
5. What happens if content or actor does not exist?
6. Are external library types leaking into the use case?
7. Does the test catch publishing by an unauthorized Author?

## Red Phase

Write failing use-case tests for:

- Content not found.
- User not found.
- Unauthorized actor.
- Publish requirement violation from domain.
- Successful publish saves content and publishes events.

## Green Phase

Implement the use case and ports with fakes.

## Refactor Phase

Keep command/result DTOs stable and move repeated test setup into builders.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Use case has tests with fakes.
- Domain rules are not duplicated in the use case.
- Ports are declared inward and implemented later by adapters.
- Events and transaction boundaries are explicit.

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

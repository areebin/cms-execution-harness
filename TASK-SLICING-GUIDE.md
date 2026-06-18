# Task Slicing Guide

Do not ask an AI agent to build a whole module in one shot. Slice by behavior and sensor.

## Good slice shape

```text
1 behavior + 1 failing test + 1 small implementation + 1 sensor run
```

## Recommended slice order per feature

1. Domain/value object tests.
2. Domain/value object implementation.
3. Use case tests with in-memory fakes.
4. Use case implementation.
5. Port definition.
6. Adapter integration test.
7. Adapter implementation.
8. HTTP/API contract test.
9. Frontend API client/DTO update.
10. Frontend state/hook/component test.
11. UI implementation.
12. E2E/smoke flow.
13. Docs/runbook update.

## Stop conditions

Stop and report when:

- A gate fails twice with the same root cause.
- Architecture needs to change.
- A secret or production credential appears.
- The task requires destructive data operations.
- Tests must be weakened to pass.


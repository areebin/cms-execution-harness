# Grill Me Task Template

Use this template for every AI/Codex task in this CMS harness.

## Task Title

`Task NNN — <single behavior slice>`

## Mission

State the smallest behavior that must exist after this task. One task should produce one observable behavior, not a whole module.

## Source of Truth

List exact docs and sections used, for example:

- `02-Software-Requirements-Specification.md §5.x`
- `04-ARCH.md §4.x / §5.x / Appendix B`
- `05-METRICS.md §2–§3`
- `06-TEST-STRATEGY.md relevant section`

## Scope

### In Scope

- One behavior.
- One failing test first.
- Minimal implementation.
- Required harness/sensor run.

### Out of Scope

- Anything that is not needed for the behavior.
- Broad refactors.
- Feature polishing.
- Production credentials or deployment changes unless this is an ops task.

## Grill Me Before Coding

Answer these before editing files:

1. What exact requirement does this task satisfy?
2. What is the smallest failing test that proves the behavior is missing?
3. What is the most likely way this implementation could violate architecture?
4. What is the most likely way this implementation could pass tests but still be wrong?
5. What files are you not allowed to touch?
6. What sensor will prove you did not break the repo?
7. What will make you stop instead of guessing?

## Red Phase

Write the failing test first. Show the expected failure.

## Green Phase

Write only enough code to pass the failing test.

## Refactor Phase

Clean structure while keeping tests green. Do not add new behavior during refactor.

## Sensors

Run the narrowest useful sensors first, then the harness suite required by the task.

```bash
python harness/runner.py run preflight
python harness/runner.py run architecture
```

## Definition of Done

- The new behavior has a test.
- All required sensors pass or a blocker is documented.
- Architecture rules remain intact.
- No secrets or unsafe commands are introduced.
- The final report includes evidence.

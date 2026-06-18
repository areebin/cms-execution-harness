# Task 004 — Content Domain Lifecycle Grill

## Mission

Implement the core Content domain model: Article/Page type, slug, status lifecycle, publish requirements, and invalid transition protection.

## Source of Truth

- `02-Software-Requirements-Specification.md §5.4` for Article/Page content rules, slug uniqueness, lifecycle transitions, publish requirements, version history, listing/search, and unpublish timing.
- `04-ARCH.md §4.5` for Content entity, value objects, lifecycle service, publish requirements checker, and domain events.

## Scope

### In Scope

- `Content` entity with identity and lifecycle behavior.
- `Slug`, `ContentType`, `ContentStatus`, `SeoMetadata`, `RichTextBody` value objects as needed.
- Draft save rule: title-only draft allowed.
- Publish requirements: title, body, valid slug, SEO description ≤ 160.
- Invalid transition errors.
- Unit tests for lifecycle behavior.

### Out of Scope

- Repository/persistence.
- HTTP endpoint behavior.
- Scheduler for scheduled publish.
- Full version history persistence.
- Public API cache behavior.

## Grill Me Before Coding

1. Are lifecycle invariants enforced on the entity/domain service rather than controller?
2. Can a Draft be saved with only Title? Prove it.
3. Can publishing happen without body or SEO description? Prove no.
4. Are invalid transitions rejected deterministically?
5. Are slugs normalized and URL-safe without using framework code?
6. Are value objects immutable?
7. Are you adding persistence concerns into domain? If yes, stop.

## Red Phase

Write failing tests for:

- Draft with title only is valid.
- Invalid slug is rejected.
- SEO description over 160 chars is rejected.
- Publish without required fields fails.
- Valid publish transition succeeds and raises domain event if applicable.
- Invalid transition returns/throws a domain error.

## Green Phase

Implement minimal value objects and entity methods.

## Refactor Phase

Extract lifecycle/publish requirement logic only if entity becomes unclear.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Content lifecycle rules are covered by unit tests.
- Domain has no external dependencies.
- Publish requirements are domain-level, not controller-level.
- Future persistence can map entity without changing domain behavior.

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

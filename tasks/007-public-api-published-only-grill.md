# Task 007 — Public API Published-Only Grill

## Mission

Implement the application/API behavior that public consumers can only read content that is Published and not scheduled for the future.

## Source of Truth

- `02-Software-Requirements-Specification.md §5.3 FR-AUTHZ-06 and §5.8 Public API` for published-only exposure.
- `04-ARCH.md §4.3` for `PublicAPI` inbound ports.
- `02-SRS §11` acceptance criteria for draft not appearing in public API.

## Scope

### In Scope

- `ListPublishedContent` and `GetPublishedContentBySlug` use-case seams.
- Repository query criteria that include `status = published` and `published_at <= now`.
- Unit/integration test with fake repository or test DB seam.
- Public result DTO shape placeholder if OpenAPI is not implemented yet.

### Out of Scope

- API key rate limiting.
- CDN/cache invalidation.
- Full OpenAPI documentation unless task 011 is active.
- Admin API content listing.

## Grill Me Before Coding

1. Can a Draft ever appear through public list or slug lookup? Prove no.
2. Can future scheduled content appear early? Prove no.
3. Is filtering enforced server-side, not only by frontend query params?
4. What is returned for unpublished content by slug: 404 or generic not found?
5. Are public DTOs free of internal audit/author private fields?
6. Is API key handling separate from content visibility logic?
7. What test would fail if someone removes the published filter later?

## Red Phase

Write failing tests proving Draft and future-scheduled content are excluded.

## Green Phase

Implement the use case/query seam minimally.

## Refactor Phase

Make visibility criteria reusable and explicit.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Public API use case excludes Draft, In Review, Unpublished, Archived, and future scheduled content.
- Visibility is enforced server-side.
- Tests prove negative cases, not only happy path.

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

# Task 006 — Media Upload Pipeline Grill

## Mission

Implement the media upload application seam: presign upload, finalize media, metadata validation, and deletion guard foundation.

## Source of Truth

- `02-Software-Requirements-Specification.md §5.5` for media library behavior.
- `04-ARCH.md §4.3–§4.7` for `Media` module ports and adapters.
- `07-OPS-ARCH.md` for object storage as an operational dependency.

## Scope

### In Scope

- `MediaItem` entity/value object basics.
- `PresignUpload` and `FinalizeMedia` use-case ports.
- `ObjectStorage` outbound port.
- `MediaRepository` outbound port.
- Unit tests with fake object storage and repository.
- Validation for allowed metadata and size/type constraints if defined in code comments/spec.

### Out of Scope

- Real S3/MinIO adapter.
- Image variant worker.
- Drag/drop UI.
- CDN integration.

## Grill Me Before Coding

1. What must be stored in DB vs object storage?
2. Can the application layer depend on S3 SDK directly? Prove no.
3. What prevents finalizing a file that was never presigned/uploaded?
4. What happens when deleting media referenced by published content?
5. Are content references checked through a port instead of cross-module entity imports?
6. Are metadata updates audited later through an event seam?
7. Is upload progress a frontend concern, not backend domain logic?

## Red Phase

Write failing tests for presign/finalize success and invalid finalize attempts.

## Green Phase

Implement minimal media entity and application use cases using ports/fakes.

## Refactor Phase

Separate storage-key validation from persistence mapping.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Media use cases do not import storage SDKs.
- Storage is behind an outbound port.
- Finalize behavior is testable without real object storage.
- Deletion guard behavior is either implemented or captured as next slice.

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

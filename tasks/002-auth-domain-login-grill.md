# Task 002 — Auth Domain and Login Grill

## Mission

Implement the first Auth vertical slice: email/password login behavior using TDD, value objects, outbound ports, and in-memory fakes.

## Source of Truth

- `02-Software-Requirements-Specification.md §5.1` for email/password auth, password rules, hashing, tokens, lockout, password reset, logout, and audit requirements.
- `04-ARCH.md §4.2–§4.8` for ports/adapters and dependency rules.
- `06-TEST-STRATEGY.md` for unit-first behavior tests.

## Scope

### In Scope

- `Email` value object.
- `PasswordHasher` outbound port.
- `TokenSigner` outbound port or token issuer seam.
- `UserRepository` read seam needed by login.
- `Login` inbound port and use case.
- Unit tests for success, missing user, invalid password, inactive user.

### Out of Scope

- Real Argon2/bcrypt adapter.
- Real JWT signing.
- HTTP controller.
- Password reset flow.
- Full account lockout implementation unless added as a separate slice.

## Grill Me Before Coding

1. Which exact FR-AUTH rows are satisfied by this slice, and which are intentionally deferred?
2. What failing test proves login behavior is missing?
3. Are password hash, token signing, and persistence expressed as ports instead of concrete libraries?
4. Could this accidentally leak plaintext passwords into logs or errors?
5. Does a deactivated user fail immediately?
6. Are errors generic enough to avoid user enumeration?
7. Are you testing behavior through the use case, not private methods?

## Red Phase

Write failing tests for:

- Valid email normalization and invalid email rejection.
- Login rejects missing user with generic auth failure.
- Login rejects invalid password with generic auth failure.
- Login rejects inactive/deactivated user.
- Login succeeds for active user and returns token result DTO.

## Green Phase

Implement minimal domain/application code only. Use fakes for repository, hasher, and token signer.

## Refactor Phase

Move validation into value objects and keep use case orchestration thin.

## Sensors

```bash
python harness/runner.py run preflight
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- Login use case has behavior tests.
- No adapter is imported into `domain/` or `application/`.
- Password hashing and token signing are ports.
- No plaintext password is logged/stored.
- Deferred auth requirements are listed in the task report.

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

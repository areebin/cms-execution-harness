# Task 003 — User RBAC Policy Grill

## Mission

Create the role and authorization policy foundation for Admin, Editor, and Author permissions.

## Source of Truth

- `01-Requirements-Specification.md` for MVP roles and RBAC scope.
- `02-Software-Requirements-Specification.md §5.2–§5.3` for user management and authorization rules.
- `04-ARCH.md §4.9` for authorization placement as policy objects called by use cases.

## Scope

### In Scope

- `UserRole` value object/enum.
- `UserStatus` if needed for deactivation checks.
- `ContentAccessPolicy` or equivalent authorization policy object.
- Unit tests for Admin, Editor, Author permission differences.
- Guard against deleting/deactivating last Admin as a separate policy seam if small.

### Out of Scope

- HTTP guards/controllers.
- Full user invitation flow.
- UI user management screens.
- Database schema.

## Grill Me Before Coding

1. Which authorization decisions must happen at service/use-case level, not only route level?
2. Can Authors ever view or edit another author's draft? Prove no.
3. Can Editors publish all content without gaining Admin user-management permissions? Prove yes/no.
4. Does Admin include Editor permissions plus user/audit management?
5. Are you mixing role checks into controllers instead of policy objects?
6. Is the test matrix broad enough to catch privilege escalation?
7. Is the policy independent of HTTP and persistence libraries?

## Red Phase

Write failing unit tests for role capabilities and content ownership checks.

## Green Phase

Implement the smallest policy/value objects that satisfy the tests.

## Refactor Phase

Name policy methods in business language, not controller language.

## Sensors

```bash
python harness/runner.py run test
python harness/runner.py run architecture
```

## Definition of Done

- RBAC behavior is tested for Admin, Editor, Author.
- Policy lives in domain/application, not HTTP controller.
- No route-only authorization assumption exists.
- Unauthorized behavior is generic and non-leaky.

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

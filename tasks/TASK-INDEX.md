# CMS MVP Grill Me Task Index

This task set is designed for an AI coding agent working under the execution harness. Do not ask the agent to build the whole CMS at once. Run tasks in order and keep each task as a small, test-driven slice.

## Recommended Execution Order

| Order | Task | Primary Repo | Purpose |
| --- | --- | --- | --- |
| 000 | `000-project-bootstrap-grill.md` | root | Verify harness, docs, repo layout, safe execution |
| 001 | `001-backend-foundation-grill.md` | `cms-api` | Create backend project foundation and hexagonal folder skeleton |
| 002 | `002-auth-domain-login-grill.md` | `cms-api` | Auth value objects, login use case, token/hash ports |
| 003 | `003-user-rbac-policy-grill.md` | `cms-api` | User roles and authorization policy matrix foundation |
| 004 | `004-content-domain-lifecycle-grill.md` | `cms-api` | Content entity, slug, status transitions, publish requirements |
| 005 | `005-content-publish-usecase-grill.md` | `cms-api` | PublishContent application use case with events and audit seam |
| 006 | `006-media-upload-pipeline-grill.md` | `cms-api` | Presign/finalize media flow through ports/adapters |
| 007 | `007-public-api-published-only-grill.md` | `cms-api` | Public API only returns published content |
| 008 | `008-audit-log-append-only-grill.md` | `cms-api` | Immutable audit events and read-only audit listing |
| 009 | `009-frontend-shell-md3-grill.md` | `cms-web` | Admin SPA shell, routes, MD3 layout, auth boundary |
| 010 | `010-content-editor-autosave-grill.md` | `cms-web` | Content editor autosave stream and safe UI states |
| 011 | `011-openapi-contract-fe-client-grill.md` | `cms-api` + `cms-web` | OpenAPI contract and generated FE API types |
| 012 | `012-infra-compose-local-run-grill.md` | `cms-infra` | Docker Compose local topology and health checks |
| 013 | `013-ci-quality-gates-grill.md` | root | CI runs harness quality gates on PR |
| 014 | `014-e2e-critical-path-grill.md` | `cms-web` + `cms-api` | Critical E2E smoke: login → create → review → publish → public read |
| 015 | `015-release-readiness-grill.md` | root | Release checklist, evidence bundle, rollback readiness |

## Rules for AI Agents

- One task equals one behavior slice.
- Always answer the Grill Me questions before editing.
- Always write the failing test first when production behavior changes.
- Never bypass the harness. Fix the root cause or document a blocker.
- Keep PRs small; split when a task starts touching unrelated modules.

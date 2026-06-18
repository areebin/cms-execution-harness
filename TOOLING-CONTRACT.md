# Tooling Contract for Source Repos

The harness discovers package scripts from `cms-api/package.json` and `cms-web/package.json`.

## Required scripts when the repo exists

### cms-api

```json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:mutation": "stryker run",
    "test:e2e": "vitest run test/e2e"
  }
}
```

### cms-web

```json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  }
}
```

## Optional deeper tools

Add these after the source code exists:

- `dependency-cruiser` or `eslint-plugin-boundaries` for stronger import rules.
- `gitleaks` for stronger secret scanning.
- `CodeQL` or `Semgrep` for SAST.
- `Stryker` for mutation testing.
- `Playwright` for E2E.
- `Testcontainers` for backend adapter integration tests.

## OpenAPI Contract Workflow

Until HTTP controllers exist, the checked source of truth is `cms-api/openapi/openapi.json`.
Frontend contract types are generated from that file into `cms-web/src/shared/api/generated/openapi-contract.ts`.

Rules:

- Do not edit generated frontend contract files by hand.
- Run `pnpm run openapi:check` from `cms-api` to validate the checked OpenAPI file.
- Run `pnpm run api:generate` from `cms-web` after changing `cms-api/openapi/openapi.json`.
- Run `pnpm run api:check` from `cms-web` to detect stale generated types.
- The harness `test` gate runs these checks through the package scripts.

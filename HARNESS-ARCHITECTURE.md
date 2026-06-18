# Harness Architecture

```text
Developer / AI Agent
        │
        ▼
AGENTS.md + task file
        │
        ▼
harness/runner.py
        │
        ├── permission guard: blocks dangerous commands
        ├── preflight: docs + git + secrets
        ├── static: lint/typecheck package scripts
        ├── tests: unit/coverage/mutation/e2e package scripts
        ├── architecture: Python boundary checker
        ├── ops: Docker Compose validation
        └── observability: JSON + Markdown reports
```

## Feedforward

- `AGENTS.md`
- `TASK-SLICING-GUIDE.md`
- `DEFINITION-OF-DONE.md`
- `TOOLING-CONTRACT.md`
- task files under `tasks/`

## Feedback

- `harness/runner.py run preflight`
- `harness/runner.py run static`
- `harness/runner.py run test`
- `harness/runner.py run architecture`
- `harness/runner.py run ops`
- CI workflow `.github/workflows/harness-ci.yml`

## Observability

- `harness/reports/latest.md`
- `harness/reports/latest.json`
- `harness/reports/harness-events.jsonl`

## Extension points

Edit `harness/config/harness.config.json` to add new suites, scripts, repos, or blocked command patterns.


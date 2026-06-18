# CMS Execution Harness

This is a runnable execution harness for the CMS MVP project.

It is designed for a repo shaped like this:

```text
cms/
├── cms-api/      # Backend: NestJS + TypeScript + Hexagonal Architecture
├── cms-web/      # Frontend: React + TypeScript + Reactive Architecture
├── cms-infra/    # Docker Compose, nginx, scripts, runbooks
├── cms-docs/     # 01..09 project documents
├── AGENTS.md
└── harness/
```

The harness can run even before all repos exist. Missing optional components are reported as `SKIP`; missing required documentation and unsafe patterns fail the gate.

## What this harness does

- Runs a preflight/doctor check.
- Blocks dangerous shell commands before execution.
- Scans for secrets and committed `.env` files.
- Checks documentation presence.
- Checks Git hygiene.
- Runs backend/frontend package scripts when present.
- Checks architecture boundaries for Hexagonal backend and Reactive frontend.
- Runs Docker Compose validation when `cms-infra/docker-compose*.yml` exists.
- Writes JSONL execution logs and Markdown reports.
- Provides GitHub Actions workflow for CI.

## First run

From the repo root:

```bash
python harness/runner.py doctor
python harness/runner.py run preflight
python harness/runner.py run architecture
python harness/runner.py run all
```

On Windows PowerShell:

```powershell
python .\harness\runner.py doctor
python .\harness\runner.py run preflight
python .\harness\runner.py run all
```

Or use wrappers:

```bash
./harness/scripts/run.sh all
```

```powershell
.\harness\scripts\run.ps1 all
```

## Main commands

```bash
python harness/runner.py list
python harness/runner.py doctor
python harness/runner.py run preflight
python harness/runner.py run static
python harness/runner.py run test
python harness/runner.py run architecture
python harness/runner.py run ops
python harness/runner.py run all
python harness/runner.py task tasks/001-auth-foundation.md
```

## Status meanings

- `PASS` — command/check passed.
- `FAIL` — required check failed.
- `SKIP` — optional component does not exist yet.
- `WARN` — non-blocking warning.

## Reports

Reports are written to:

```text
harness/reports/
├── latest.json
├── latest.md
└── harness-events.jsonl
```

## How to use with Codex / AI agent

1. Put the whole harness folder and `AGENTS.md` in the repo root.
2. Ask the agent to read `AGENTS.md` and the task file in `tasks/`.
3. Agent must run `python harness/runner.py run preflight` before changing code.
4. Agent must follow Red → Green → Refactor.
5. Agent must run the relevant harness suite before declaring done.
6. Any failed sensor must be fixed or logged in `BUG-KNOWLEDGE-BASE.md`.


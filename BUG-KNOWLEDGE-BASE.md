# BUG_KNOWLEDGE_BASE.md

Use this file to record recurring harness, development, CI, and runtime failures.

## Template

```markdown
## Signal H-XXX — <short name>

- First seen: YYYY-MM-DD
- Layer: harness | backend | frontend | infra | docs | CI
- Symptom:
- Root cause:
- Detection sensor:
- Fix:
- Prevention:
- Runbook:
- Status: open | mitigated | fixed
```

## Signal H-001 - Windows Python step shell quoting

- First seen: 2026-06-17
- Layer: harness
- Symptom: `secrets.scan` failed with `The filename, directory name, or volume label syntax is incorrect.`
- Root cause: Python harness steps were built as shell strings with Unix-style single quotes, which Windows command execution rejected.
- Detection sensor: `python harness/runner.py run preflight`
- Fix: Run Python harness checks through an argument list instead of shell-quoted command strings.
- Prevention: `harness.tests.test_runner` covers Python step invocation shape.
- Runbook: Re-run preflight; inspect `harness/reports/latest.md` if a Python check fails before scanner output appears.
- Status: fixed

## Signal H-002 - Generated Stryker artifacts scanned by local gates

- First seen: 2026-06-17
- Layer: harness | backend
- Symptom: Backend lint failed after mutation testing because `.stryker-tmp` sandbox files were linted and scanned.
- Root cause: Generated mutation-testing artifacts were not excluded from ESLint, secret scan, or architecture scan traversal.
- Detection sensor: `python harness/runner.py run all`
- Fix: Ignore `.stryker-tmp` in backend ESLint and harness scanners.
- Prevention: `harness.tests.test_generated_artifact_skips` covers scanner behavior for Stryker temp files.
- Runbook: If lint reports files under `.stryker-tmp`, verify ignore configuration before changing production code.
- Status: fixed

## Signal H-003 - Secret scan traverses local package-store artifacts

- First seen: 2026-06-17
- Layer: harness
- Symptom: `secrets.scan` reported stale findings from `.pnpm-store` after tests and package installs.
- Root cause: The secret scanner traversed pnpm's generated local project store under the workspace.
- Detection sensor: `python harness/runner.py run preflight`
- Fix: Ignore `.pnpm-store` in the secret scanner and keep test credential literals short/non-secret.
- Prevention: `harness.tests.test_generated_artifact_skips` covers pnpm-store skip behavior.
- Runbook: If secret scan reports files under `.pnpm-store`, treat it as generated cache traversal and verify scanner skip rules.
- Status: fixed

## Signal H-004 - Docker Desktop Linux engine pipe unavailable

- First seen: 2026-06-17
- Layer: infra | harness
- Symptom: `infra.compose.ps` warns with `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.`
- Root cause: Docker Desktop is not running or its Linux engine named pipe is unavailable to the current shell.
- Detection sensor: `python harness/runner.py run all`
- Fix: Start Docker Desktop and wait for the Linux engine before rerunning the harness.
- Prevention: Keep Docker Desktop running for local infra sensors; treat `infra.compose.config` as the source check when the engine is unavailable.
- Runbook: Run `docker compose -f cms-infra/docker-compose.yml --project-name cms-local config` to validate source configuration, then rerun `docker compose ps` after Docker Desktop is healthy.
- Status: open

## Signal H-005 - Playwright web server teardown hangs on Windows

- First seen: 2026-06-18
- Layer: frontend | backend
- Symptom: The critical-path Playwright assertion passed, but `pnpm.cmd run test:e2e` did not exit.
- Root cause: Playwright's `webServer` lifecycle did not reliably complete teardown of the Node critical-path server on Windows.
- Detection sensor: `pnpm.cmd run test:e2e`
- Fix: Spawn the server from the E2E suite, poll its health endpoint, and use bounded teardown with a Windows process-tree force-kill fallback.
- Prevention: Keep E2E-owned runtime processes in test hooks with explicit readiness and cleanup.
- Runbook: After the E2E command exits, verify no process is listening on the configured `E2E_PORT`.
- Status: fixed

## Signal H-006 - Windows harness child-output decode failure

- First seen: 2026-06-18
- Layer: harness | backend
- Symptom: A full harness run emitted a background `UnicodeDecodeError` while collecting mutation-test output, leaving the step diagnostics empty.
- Root cause: Python decoded child-process pipes with the Windows CP1252 default even though Node tooling emitted UTF-8/ANSI byte sequences.
- Detection sensor: `python harness/runner.py run all`
- Fix: Decode all harness subprocess output explicitly as UTF-8 and replace isolated invalid bytes.
- Prevention: `harness.tests.test_runner` asserts the subprocess encoding and error policy.
- Runbook: If a tool emits undecodable output, preserve the command exit code and inspect replacement-marked output in `harness/reports/latest.md`.
- Status: fixed

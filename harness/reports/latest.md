# Harness Report — FAIL

Generated: `2026-06-18T12:39:28.276932+00:00`

## Counts

- **PASS**: 16
- **FAIL**: 1
- **SKIP**: 0
- **WARN**: 2

## Blocking failures

- secrets.scan

## Step results

| Status | Required | Step | Reason | Duration |
|---|---:|---|---|---:|
| PASS | True | `docs.required` | All required docs found | 0.001s |
| PASS | False | `git.status` | Working tree has changes | 0.109s |
| FAIL | True | `secrets.scan` | exit code 1 | 25.99s |
| PASS | True | `ci.contract` | exit code 0 | 0.096s |
| PASS | False | `backend.install` | exit code 0 | 2.559s |
| WARN | False | `backend.lint` | exit code 1 | 4.632s |
| PASS | False | `backend.typecheck` | exit code 0 | 1.894s |
| PASS | False | `frontend.install` | exit code 0 | 0.631s |
| PASS | False | `frontend.lint` | exit code 0 | 4.335s |
| PASS | False | `frontend.typecheck` | exit code 0 | 2.176s |
| PASS | False | `backend.test` | exit code 0 | 1.736s |
| PASS | False | `backend.coverage` | exit code 0 | 1.976s |
| PASS | False | `backend.mutation` | exit code 0 | 32.496s |
| PASS | False | `frontend.test` | exit code 0 | 3.152s |
| PASS | False | `frontend.coverage` | exit code 0 | 3.182s |
| PASS | False | `frontend.e2e` | exit code 0 | 1.666s |
| PASS | True | `architecture.boundaries` | exit code 0 | 19.144s |
| PASS | False | `infra.compose.config` | exit code 0 | 0.501s |
| WARN | False | `infra.compose.ps` | exit code 1 | 0.37s |

## Failed/Warn command output tails

### secrets.scan

Command: `C:\Users\areeb\AppData\Local\Python\pythoncore-3.14-64\python.exe C:\Areebin\cms-execution-harness\harness\lib\secret_scan.py --root C:\Areebin\cms-execution-harness`

STDOUT:
```text
Secret scan failed:
- cms-web\test\e2e\content-critical-path.spec.ts:12: possible generic_secret_assignment
- cms-api\runtime\critical-path-server.mjs:6: possible generic_secret_assignment

```

### backend.lint

Command: `pnpm run lint`

STDOUT:
```text

> cms-api@0.0.0 lint C:\Areebin\cms-execution-harness\cms-api
> eslint .


C:\Areebin\cms-execution-harness\cms-api\runtime\critical-path-server.mjs
    5:10  error  'process' is not defined                                                                         no-undef
    6:13  error  'process' is not defined                                                                         no-undef
    9:30  error  'process' is not defined                                                                         no-undef
   36:1   error  'process' is not defined                                                                         no-undef
   37:22  error  'process' is not defined                                                                         no-undef
  281:17  error  Unsafe argument of type `Buffer<any>` assigned to a parameter of type `Buffer<ArrayBufferLike>`  @typescript-eslint/no-unsafe-argument
  281:17  error  'Buffer' is not defined                                                                          no-undef
  281:50  error  'Buffer' is not defined                                                                          no-undef
  288:3   error  Unsafe return of a value of type `any`                                                           @typescript-eslint/no-unsafe-return
  288:21  error  'Buffer' is not defined                                                                          no-undef

âœ– 10 problems (10 errors, 0 warnings)

â€‰ELIFECYCLEâ€‰ Command failed with exit code 1.

```

### infra.compose.ps

Command: `docker compose ps`

STDERR:
```text
error during connect: Get "http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.51/containers/json?filters=%7B%22label%22%3A%7B%22com.docker.compose.config-hash%22%3Atrue%2C%22com.docker.compose.oneoff%3DFalse%22%3Atrue%2C%22com.docker.compose.project%3Dcms-local%22%3Atrue%7D%7D": open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.

```

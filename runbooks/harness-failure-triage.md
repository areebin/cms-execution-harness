# Runbook — Harness Failure Triage

## 1. Read the report

```bash
cat harness/reports/latest.md
```

## 2. Classify failure

| Failure | Likely root cause | Next action |
|---|---|---|
| `docs.required` | docs not copied into repo | place docs in `cms-docs/` or root |
| `secrets.scan` | committed `.env` or token-like value | remove secret, rotate if real |
| `architecture.boundaries` | wrong import or side effect in component | move dependency behind port/shared/api layer |
| package script `SKIP` | repo/package script not created yet | create repo or script when task reaches that layer |
| Docker command `WARN` | Docker daemon/compose file unavailable | start Docker or fix compose file |

## 3. Fix smallest cause

Do not weaken the harness to pass. Fix the code, structure, config, or task slice.

## 4. Rerun the failing sensor

```bash
python harness/runner.py run <suite>
```

## 5. Record recurring failure

Add a signal to `BUG-KNOWLEDGE-BASE.md` when the same issue may recur.

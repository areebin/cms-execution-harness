# Sensor Steering

Sensor steering means using automated feedback to guide the next action.

## Default loop

```text
run sensor → read failure → classify → fix smallest cause → rerun same sensor → run wider suite
```

## Failure classification

| Class | Meaning | Action |
|---|---|---|
| Missing tool | Node/Docker/pnpm not installed | Document blocker or install locally |
| Missing repo | cms-api/cms-web/cms-infra not present | SKIP if optional; fail only if task requires it |
| Test failure | Behavior broken | Fix implementation, not test |
| Type/lint failure | Static contract broken | Fix code or boundary |
| Architecture failure | Layer dependency broken | Move code to correct port/adapter/shared boundary |
| Secret finding | Sensitive value risk | Remove secret, rotate if real, add example placeholder |
| Docker failure | Infra/runtime not healthy | Check Docker daemon, compose config, ports, env |

## Escalation rule

If the same sensor fails twice after attempted fixes, record a signal in `BUG-KNOWLEDGE-BASE.md` and narrow the task.


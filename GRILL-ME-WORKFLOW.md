# Grill Me Workflow for CMS Execution Harness

Use the `tasks/*-grill.md` files to drive AI/Codex work. The purpose of Grill Me is to pressure-test assumptions before the agent edits files.

## How to Run a Task

1. Open `tasks/TASK-INDEX.md`.
2. Pick the next task in order.
3. Paste the whole task into the agent.
4. Require the agent to answer **Grill Me Before Coding** first.
5. Run the listed sensors.
6. If a sensor fails twice, stop and add/update `BUG-KNOWLEDGE-BASE.md`.

## Command Pattern

```bash
python harness/runner.py run preflight
python harness/runner.py run static
python harness/runner.py run test
python harness/runner.py run architecture
python harness/runner.py run ops
python harness/runner.py run all
```

## Rule

Never ask the agent to "build the CMS". Ask it to complete one task file and produce evidence.

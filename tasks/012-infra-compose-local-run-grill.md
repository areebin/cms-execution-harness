# Task 012 — Infra Compose Local Run Grill

## Mission

Create the minimal `cms-infra` Docker Compose setup that can validate local runtime topology and health checks without touching production.

## Source of Truth

- `07-OPS-ARCH.md` for single Linux VM, Docker Engine, Docker Compose, `.env`, container topology, health checks, logging, and backup expectations.
- `09-ONBOARDING.md` for developer tooling expectations.

## Scope

### In Scope

- `cms-infra/docker-compose.yml` or `compose.yml` for local dev services.
- `.env.example` with non-secret placeholders.
- Health checks for core services where possible.
- `docker compose config` passes.
- Local-only volumes and networks.

### Out of Scope

- Production deployment.
- Real secrets.
- Cloud provisioning.
- Backup/restore full automation unless separate task.

## Grill Me Before Coding

1. Does Compose config validate without requiring production secrets?
2. Are secrets represented as placeholders in `.env.example`, not real values?
3. Are containers named and networked consistently with ops architecture?
4. Are destructive Docker commands avoided?
5. Do health checks fail honestly when services are unhealthy?
6. Is data persistence local and explicit?
7. Can a new developer understand how to start/stop without risking data loss?

## Red Phase

Run `docker compose config` and capture missing/invalid compose setup as the initial failure if absent.

## Green Phase

Add the minimal compose file and env example to pass config validation.

## Refactor Phase

Add comments and names only where they reduce operational ambiguity.

## Sensors

```bash
python harness/runner.py run preflight
python harness/runner.py run ops
```

## Definition of Done

- `docker compose config` passes.
- `.env.example` contains no real secrets.
- No production host paths or credentials are embedded.
- `docker compose ps` is run only when a local engine is available; otherwise blocker is documented.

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

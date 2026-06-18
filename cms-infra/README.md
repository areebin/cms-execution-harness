# CMS Local Infrastructure

This directory contains the local Docker Compose topology for CMS MVP development.

Safe commands:

```powershell
docker compose config
docker compose up -d
docker compose ps
docker compose stop
```

Copy `.env.example` to `.env` only for local overrides. Do not commit `.env`.

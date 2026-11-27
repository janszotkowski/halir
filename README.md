# halir

Self-hosted income and expense tracker. One Go binary, one Docker image, one SQLite file.

## Layout

pnpm workspace + Turborepo:

| Package                             | What                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `apps/backend` (`@halir/backend`)   | Go API over SQLite; `package.json` only lets turbo run the `go` commands. `api/openapi.yaml` is the API contract.  |
| `apps/frontend` (`@halir/frontend`) | React SPA (TanStack Start in SPA mode, Router, Query, Tailwind, motion); the build is embedded into the Go binary. |

Every dependency is pinned to an exact version, and pnpm refuses anything published less than 7 days ago
(`minimumReleaseAge` in `pnpm-workspace.yaml`). Go and golangci-lint are pinned in `mise.toml`.

## Develop

```bash
mise install
pnpm install
pnpm dev
```

Frontend on http://localhost:3000 (forwards `/api` to the backend on :8080). `pnpm verify` runs what CI runs.

## Run

```bash
docker compose up -d --build
```

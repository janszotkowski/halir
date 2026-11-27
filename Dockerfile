# The whole app in one image: the frontend is built with pnpm, copied into apps/backend/web and embedded into the Go
# binary, which then runs alone on an empty base. `docker compose up -d --build` builds and starts it.
# Base images are pinned by digest (a tag can be moved to other content).

# ---- frontend ----
FROM node:24.22.3-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS web
ENV PNPM_HOME=/pnpm CI=true COREPACK_HOME=/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0
ENV PATH=$PNPM_HOME:$PATH
WORKDIR /repo
# pnpm through Corepack, which checks the download against the sha512 in package.json's `packageManager`.
COPY package.json ./
RUN corepack enable pnpm && corepack install && pnpm --version
# The manifests only: copying them first keeps the install layer when only source changes. The pnpm store is a
# BuildKit cache shared by every build, so a changed lockfile downloads only what is new.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store --filter @halir/frontend...
COPY tsconfig.base.json ./
COPY apps/frontend apps/frontend
RUN pnpm --filter @halir/frontend build

# ---- backend ----
FROM golang:1.27.4-bookworm@sha256:4fa7c968ba93f1635670522dbb01a2c78150443e1385746924566079f36570ea AS server
WORKDIR /src
COPY apps/backend/go.mod apps/backend/go.sum* ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY apps/backend ./
# The SPA build goes where the Go code embeds it from (`//go:embed web`).
COPY --from=web /repo/apps/frontend/dist/client ./web
# Static binary: no C library needed at runtime (pure-Go SQLite driver), so it runs on `scratch`. `timetzdata` embeds
# the time zone database, which `scratch` does not have.
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -tags timetzdata -o /out/halir ./cmd/halir \
    && mkdir /out/data

# ---- runtime ----
FROM scratch
COPY --from=server /out/halir /halir
COPY --from=server --chown=65532:65532 /out/data /data
ENV HOST=0.0.0.0 PORT=8080 DATABASE_PATH=/data/halir.db
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/halir"]

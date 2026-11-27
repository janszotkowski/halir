// Command halir is the whole app: the HTTP API over SQLite and the embedded frontend, in one binary.
package main

import "log"

func main() {
	// Order of start-up (M1, see docs/plan.md), each step its own package under internal/:
	//   1. config     – read HOST, PORT, DATABASE_PATH and OTEL_* from the environment
	//   2. telemetry  – OTel tracer, meter and slog logger over OTLP; off when no endpoint is set
	//   3. store      – open SQLite (WAL), run the goose migrations, sqlc queries
	//   4. ledger     – accounts, transactions, the sum-to-zero invariant
	//   5. auth       – passkey ceremonies, sessions, middleware
	//   6. httpapi    – the routes of api/openapi.yaml, SSE, and the embedded web/ build
	//   7. listen and shut down cleanly on SIGINT/SIGTERM
	log.Println("halir")
}

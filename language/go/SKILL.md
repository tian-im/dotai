---
name: go
description: "Go development patterns, style, and conventions. Load when working with .go files."
---

# Go Principles

This skill provides Go-specific coding principles.

## Go style (Effective Go)

- Use `gofmt` / `go fmt` for all formatting — no exceptions.
- Use `goimports` to manage import ordering and grouping.
- Use `golangci-lint` for comprehensive linting; enable `staticcheck` checks.
- Follow the standard project layout: `cmd/`, `internal/`, `pkg/`.
- Use `CamelCase` for exported names, `camelCase` for unexported.
- Keep line lengths reasonable; gofmt does not enforce a strict limit.
- Use short variable names for short-lived variables (`i`, `n`, `err`).

## Idiomatic Go

- Return errors, don't panic. Panic only for truly unrecoverable states.
- Use `fmt.Errorf("context: %w", err)` with `%w` to wrap errors for
  unwrapping with `errors.Is()` and `errors.As()`.
- Define sentinel errors with `errors.New("ErrFoo")` or custom types
  implementing `Error()`. Use `errors.Is()` to check them.
- Use `defer` for cleanup (close files, unlock mutexes) — defer right after
  acquiring the resource.
- Prefer composition over inheritance; use embedding (`struct` embedding)
  to reuse behaviour, not types.
- Use interfaces to define behaviour, not data. Accept interfaces, return
  structs.
- Use `context.Context` as the first parameter of functions that may block,
  need cancellation, carry deadlines, or pass request-scoped values.
- Use `any` (alias for `interface{}`) for truly generic containers; prefer
  generics (Go 1.18+) for type-safe containers and algorithms.
- Use `slog` (Go 1.21+) for structured logging: `slog.Info("msg", "key", val)`.

## Concurrency

- Use goroutines for concurrent work, channels for communication.
- Use `sync.WaitGroup` to wait for a collection of goroutines.
- Use `sync.Mutex` or `sync.RWMutex` for shared state protection; prefer
  `RWMutex` when reads >> writes.
- Use `sync.Once` for lazy initialisation and one-time setup.
- Use `select` with channels for multiplexing and timeouts.
- Avoid goroutine leaks — ensure every goroutine has a termination path
  (use `context.Context` cancellation or a done channel).
- Use `errgroup` (`golang.org/x/sync/errgroup`) for error-propagating
  concurrent work with automatic context cancellation.
- Use `semaphore.Weighted` (`golang.org/x/sync/semaphore`) to bound
  concurrency when many goroutines would overwhelm a resource.
- Prefer `sync.Map` for maps with high-contention read/write patterns;
  otherwise use a `sync.RWMutex`-guarded `map`.

## Testing

- Use the standard `testing` package with `go test`.
- Name test files `*_test.go` alongside the code they test.
- Use table-driven tests (`[]struct{ name, input, want }`) for multiple
  input/output cases.
- Use `t.Run("subtest", ...)` for subtests within table-driven tests.
- Use `t.Helper()` for test helper functions so failure lines point to
  the caller, not the helper.
- Use `t.Cleanup()` for teardown instead of deferred cleanup in tests.
- Use `testify/assert` for non-fatal assertions, `testify/require` for
  fatal ones (stop test on failure).
- Write example functions (`ExampleXxx`) for runnable documentation with
  output assertions.
- Use `go test -bench=. -benchmem` for benchmarks; use `-count` for
  statistical significance.
- Use `fuzzing` (`FuzzXxx`) for automated edge-case discovery.
- Profile with `go test -cpuprofile`, `-memprofile`, `-trace`.
- **Aim for 100% line coverage** on business logic and core domain code.
  Use `go test -cover` to measure and enforce in CI.

## HTTP servers

- Use `http.Server` with explicit `ReadTimeout`, `WriteTimeout`, and
  `IdleTimeout` to prevent resource exhaustion.
- Use `http.TimeoutHandler` or middleware for per-handler deadlines.
- Use `net/http/httptest` for testing HTTP handlers and clients.
- Use middleware chaining for cross-cutting concerns (logging, auth,
  recovery, rate limiting).
- Add `RequestID` middleware for request tracing; propagate via context.
- Use `encoding/json` with `json:"field_name"` struct tags; prefer
  `json.Decoder` over `json.Unmarshal` for streams.

## Performance

- Profile before optimising: use `pprof` (`net/http/pprof` or
  `runtime/pprof`) and `trace` (`runtime/trace`).
- Use `go test -bench` with `BenchmarkXxx` functions for targeted
  micro-benchmarks.
- Preallocate slices with `make([]T, 0, expectedCap)` when capacity is
  known to avoid reallocation.
- Use `strings.Builder` for building strings in a loop.
- Use `sync.Pool` for frequently allocated, short-lived objects.
- Use `runtime.GOMAXPROCS(0)` to respect CPU limits in containers.
- Use `testmain` for benchmarks when setup cost is high (one-time
  setup for the whole package).

## Dependencies

- Use Go modules (`go mod init`, `go mod tidy`).
- Pin direct dependencies; review indirect ones.
- Avoid `replace` directives in published modules; use them only for
  local development.
- Minimise dependency depth — prefer the standard library when practical.
- Audit dependencies with `govulncheck` for known vulnerabilities.
- Run `go mod verify` in CI to ensure the module hash is unchanged.

## Build & tooling

- Use build tags (`//go:build`) for platform-specific or conditional code.
- Use `//go:generate` comments to automate code generation (run with
  `go generate ./...`).
- Use `go vet ./...` as a mandatory CI step; enable `shadow` checker.
- Use `-race` flag during test and CI runs to detect data races.
- Use `go build -ldflags="-s -w"` for smaller production binaries.
- Use `go env -w GOPRIVATE=your-private-module` for private module access.

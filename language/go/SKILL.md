---
name: go
description: "Go development patterns, style, and conventions. Load when working with .go files."
---

# Go Principles

This skill provides Go-specific coding principles.

## Go style (effective Go)

- Use `gofmt` / `go fmt` for all formatting — no exceptions.
- Use `goimports` to manage import ordering and grouping.
- Follow the standard project layout: `cmd/`, `internal/`, `pkg/`.
- Use `CamelCase` for exported names, `camelCase` for unexported.
- Keep line lengths reasonable; gofmt does not enforce a specific limit.
- Use short variable names for short-lived variables (`i`, `n`, `err`).

## Idiomatic Go

- Return errors, don't panic. Panic only for truly unrecoverable states.
- Use the `error` interface; define sentinel errors with `errors.New()` or
  custom types implementing `Error()`.
- Use `defer` for cleanup (close files, unlock mutexes).
- Prefer composition over inheritance (Go has no classes — use embedding).
- Use interfaces to define behaviour, not data.
- Accept interfaces, return structs.
- Use `context.Context` as the first parameter of functions that may block
  or need cancellation.

## Concurrency

- Use goroutines for concurrent work, channels for communication.
- Use `sync.WaitGroup` to wait for a collection of goroutines.
- Use `sync.Mutex` or `sync.RWMutex` for shared state protection.
- Use `select` with channels for multiplexing and timeouts.
- Avoid goroutine leaks — ensure every goroutine has a termination path.
- Use `errgroup` (golang.org/x/sync/errgroup) for error-propagating
  concurrent work.

## Testing

- Use the standard `testing` package with `go test`.
- Name test files `*_test.go` alongside the code they test.
- Use table-driven tests for multiple input/output cases.
- Use `t.Run()` for subtests.
- Use `t.Helper()` for test helper functions.
- Use `testify/assert` or `testify/require` for richer assertions
  (optional, preferred for complex comparisons).

## Dependencies

- Use Go modules (`go mod init`, `go mod tidy`).
- Pin direct dependencies; review indirect ones.
- Vendor dependencies (`go mod vendor`) for reproducible builds in CI.
- Minimise dependency depth — prefer the standard library when practical.

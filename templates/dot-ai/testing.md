# Testing Principles

Generic testing guidelines applicable to most projects. Supplement with
language-specific testing tools (see language skills for RSpec, Jest, pytest,
etc.).

---

## Testing philosophy

- **Test behaviour, not implementation**. Tests should validate what the code
  does, not how it does it internally.
- **One assertion concept per test**. A test should fail for one clear reason.
- **Tests are documentation**. A well-written test suite describes the system's
  contract to future readers.
- **Red-green-refactor**: write a failing test first, make it pass, then
  clean up.

---

## Test types

### Unit tests
- Cover individual functions, methods, or classes in isolation.
- Mock or stub external dependencies (databases, APIs, file system).
- Fast to run — aim for milliseconds per test.

### Integration tests
- Cover interactions between components (service + database, API + auth).
- Use real or containerised dependencies where practical.
- Slower than unit tests but provide higher confidence.

### End-to-end tests
- Cover full user journeys through the system.
- Test critical paths only — they are slow and brittle.
- Use them sparingly; prefer lower-level tests for broad coverage.

### Snapshot / golden tests
- Capture output (rendered UI, serialized data, generated files) and compare
  against a known-good reference.
- Update snapshots deliberately when the output changes intentionally.

---

## Best practices

### Writing tests
- Name tests descriptively: `test_create_user_returns_201` or
  `it "creates a user and returns a 201 status"`.
- Arrange-Act-Assert (Given-When-Then) structure for clarity.
- Test edge cases: empty input, boundary values, error conditions, null
  values.
- Test both the happy path and error paths.
- Avoid test interdependence — each test should set up its own state.

### Test data
- Use factories or builders over fixtures for flexibility.
- Avoid shared, mutable global state in tests.
- Clean up created data between tests (transactions, teardown hooks).
- Use realistic data that mirrors production shapes.

### Coverage
- Aim for meaningful coverage, not 100% for its own sake.
- Focus coverage goals on business logic and core domain code.
- Exclude generated code, boilerplate, and trivial getters/setters from
  coverage requirements.

### Flakiness
- Identify and quarantine flaky tests immediately — they erode trust in the
  suite.
- Use retries only as a temporary band-aid; fix the root cause.
- Prefer deterministic test data over random generation.
- Avoid timing-dependent assertions (use explicit waits or polling).

---

## Pre-submission

Before opening a PR:

- [ ] All existing tests pass (green CI / pre-commit hook)
- [ ] New code has corresponding tests
- [ ] Bug fixes include a test that reproduces the bug
- [ ] Performance-sensitive changes include benchmarks where applicable

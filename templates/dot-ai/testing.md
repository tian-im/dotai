# Testing Principles

Generic testing guidelines applicable to most projects. Supplement with
language-specific testing tools (see language skills for RSpec, Jest, pytest,
etc.).

---

## The Iron Law

```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

Write code before the test? Delete it. Start over.

**No exceptions:**
- Don't keep it as "reference"
- Don't "adapt" it while writing tests
- Don't look at it — delete means delete
- Implement fresh from tests. Period.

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

## Red-Green-Refactor cycle

### RED — Write a failing test

Write one minimal test showing what should happen.

Requirements:
- One behaviour per test
- Clear, descriptive name
- Real code (no mocks unless unavoidable)

### Verify RED — Watch it fail

**Mandatory. Never skip.** Run the test and confirm:

- Test fails (does not error)
- Failure message is expected
- Fails because the feature is missing, not because of typos

If the test passes, you're testing existing behaviour — fix the test. If
the test errors, fix the error and re-run until it fails correctly.

### GREEN — Write minimal code

Write the simplest code to pass the test. Don't add features, refactor
other code, or "improve" beyond what the test requires.

### Verify GREEN — Watch it pass

**Mandatory.** Run the test and confirm:

- Test passes
- Other tests still pass
- Output is pristine (no errors, warnings)

If the test fails, fix the code — not the test. If other tests fail, fix
them now.

### REFACTOR — Clean up

Only after GREEN: remove duplication, improve names, extract helpers. Keep
tests green. Don't add behaviour.

### Repeat

Next failing test for the next feature. Bug found? Write a failing test
that reproduces it, then follow the cycle. Never fix bugs without a test.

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

## Rationalization table

| Excuse | Reality |
|--------|---------|
| "Too simple to test" | Simple code breaks. A test takes 30 seconds. |
| "I'll test after" | Tests written after pass immediately — which proves nothing. You never watched them fail, so you don't know they can catch the bug. |
| "Tests after achieve the same goals" | Tests-after answer "what does this do?"; tests-first answer "what *should* this do?". Tests written after are biased by the code you already wrote. |
| "Already manually tested" | Manual testing is ad-hoc: no record of what you covered, no way to re-run. "Worked when I tried it" ≠ comprehensive. |
| "Deleting X hours of work is wasteful" | Sunk cost fallacy. The real choice: rewrite with TDD (high confidence) vs. keep code you can't trust. Keeping untrustworthy code is the waste. |
| "Keep as reference, write tests first" | You'll adapt it. That's testing after. Delete means delete. |
| "TDD will slow me down" | TDD catches bugs before commit, prevents regressions, enables refactoring. "Pragmatic" shortcuts mean debugging in production. |
| "Existing code has no tests" | You're improving it. Add tests for existing code, then TDD for new code. |

---

## Red Flags — STOP and start over

If any of these apply, delete the code and start over with TDD:

- Code was written before the test
- Test passes immediately (you didn't watch it fail)
- Adding tests "later" or "after implementation"
- Rationalizing "just this once" or "this is different"
- Keeping written code as "reference" while writing tests
- "I already manually tested it"
- "TDD is dogmatic, I'm being pragmatic"

**All of these mean: Delete code. Start over with TDD.**

---

## Verification checklist

Before marking testing work as complete:

- [ ] Every new function or method has a test
- [ ] Watched each test fail before implementing (RED verified)
- [ ] Each test failed for the expected reason (feature missing, not typo)
- [ ] Wrote minimal code to pass each test (GREEN)
- [ ] All tests pass in a clean run
- [ ] Output is pristine (no errors, warnings)
- [ ] Tests use real code (mocks only if unavoidable)
- [ ] Edge cases and error paths are covered

---

## Pre-submission

Before opening a PR:

- [ ] All existing tests pass (green CI / pre-commit hook)
- [ ] New code has corresponding tests
- [ ] Bug fixes include a test that reproduces the bug
- [ ] Performance-sensitive changes include benchmarks where applicable

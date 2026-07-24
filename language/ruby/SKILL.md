---
name: ruby
description: "Ruby and Rails development patterns, style, and conventions. Load when working with .rb, .erb, .rake, Gemfile files."
---

# Ruby / Rails Principles

This skill provides Ruby-specific coding principles.

## Ruby style

- Order methods by level of abstraction (high-level orchestration before
  helper methods) within each visibility section.
- Freeze constants (`CONSTANT = 'value'.freeze`).
- Prefer `Struct` over `OpenStruct` for new data objects.
- Avoid `rescue Exception` — rescue specific exception classes.
- Use keyword arguments over positional options hashes for new APIs.
- Prefer `&.` safe navigation over `try()` for method chaining on nils.

## ActiveRecord / ORM

- Avoid adding lifecycle logic via ActiveRecord callbacks for new features;
  use service objects instead.
- Use scopes with consistent naming:
  - `for_` prefix for `belongs_to` filter scopes
  - `with_` prefix for joins/includes/boolean scopes
  - `order_by_` prefix for ordering scopes
- Batch database operations; avoid loading all records into memory.
- Use transactions for multi-step operations that must be atomic.

## Testing (RSpec / Minitest)

- Use factories over fixtures for flexible test data.
- Group related tests with `describe` / `context` blocks.
- Avoid `should` syntax in RSpec — prefer `expect`.
- Test one assertion concept per example.
- Use let blocks for shared setup, but prefer local variables for simple
  cases to reduce indirection.

## Background jobs

- Make jobs idempotent — running them twice should be safe.
- Keep job arguments small (pass record IDs, not objects).
- Set explicit queue names and retry policies.
- Log job start, completion, and failure with structured data.

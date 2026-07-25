---
name: ruby
description: "Ruby and Rails development patterns, style, and conventions. Load when working with .rb, .erb, .rake, Gemfile, or Rails project files. Covers Ruby 3.x+ idioms, Rails conventions (models, controllers, migrations, testing), OOP design (Sandi Metz), and security scanning (Brakeman)."
---

# Ruby / Rails Principles

Comprehensive principles for Ruby and Rails development, merging modern Ruby 3.x+
idioms, Rails conventions, OOP design, testing discipline, and security hygiene.

---

## Ruby Core Language

### Style and Idioms

- Freeze constants (`CONSTANT = 'value'.freeze`; use `# frozen_string_literal: true` pragma at the top of every file).
- Prefer `Struct` over `OpenStruct` for new data objects.
- Avoid `rescue Exception` — rescue specific exception classes like `StandardError`.
- Use keyword arguments over positional options hashes for new APIs.
- Prefer `&.` safe navigation over `try()` for method chaining on nils. For deep chains (3+ links), extract to a method or use an explicit nil check.
- Use guard clauses to reduce nesting: `return unless value.valid?` before main logic.
- Use literal constructors: `%w[draft published archived]` for word arrays, `%i[name email]` for symbol arrays.
- Use `Hash#fetch` for required keys: `config.fetch(:api_key)` raises `KeyError` if missing.
- Use predicate (`?`) suffix for boolean methods and bang (`!`) suffix for dangerous/raising versions. Always provide a non-bang alternative when defining bang methods.
- Use `:semver` for version constants; no "v" prefix.

### Modern Ruby (3.x+ Features)

```ruby
# Pattern matching (3.0+)
case response
in { status: 200, body: { users: [{ name: }, *] } }
  "First user: #{name}"
in { status: (400..), error: message }
  "Error: #{message}"
end

# Endless methods (3.0+)
def square(x) = x * x
def admin? = role == "admin"

# Numbered block parameters (2.7+)
[1, 2, 3].map { _1 * 2 }

# Data class - immutable value objects (3.2+)
Point = Data.define(:x, :y)
p = Point.new(x: 1, y: 2)
p.with(x: 3)  # => Point(x: 3, y: 2)

# Hash#except (3.0+)
params.except(:password, :admin)

# filter_map (2.7+) - select + map in one pass
users.filter_map { |u| u.email if u.active? }

# tally (2.7+)
%w[a b a c b a].tally  # => {"a"=>3, "b"=>2, "c"=>1}
```

### Error Handling

**Weirich convention:** Use `fail` for new exceptions, `raise` only for re-raising.

```ruby
def process(order)
  fail ArgumentError, "Order cannot be nil" if order.nil?
  begin
    gateway.charge(order)
  rescue PaymentError => e
    logger.error("Payment failed: #{e.message}")
    raise  # re-raise with raise
  end
end
```

**Custom exception hierarchies:** Group domain exceptions under a base error.

```ruby
module MyApp
  class Error < StandardError; end
  class PaymentError < Error; end
  class InsufficientFundsError < PaymentError; end
end
```

**Result objects** for expected failure paths (avoid exceptions for control flow):

```ruby
class Result
  attr_reader :value, :error
  def self.success(value) = new(value: value)
  def self.failure(error) = new(error: error)
  def initialize(value: nil, error: nil) = (@value, @error = value, error)
  def success? = error.nil?
  def failure? = !success?
end
```

### Performance

- **Frozen strings:** Add `# frozen_string_literal: true` to every file. Prevents mutation and reduces allocations.
- **String building:** Use `<<` (O(n)) not `+=` (O(n²)) in loops. Best: `items.map(&:to_s).join`.
- **Efficient enumeration:** Use `each_with_object` for building results (avoids intermediate arrays). Use lazy enumerables for large/infinite sequences: `(1..Float::INFINITY).lazy.select(&:odd?).first(10)`.
- **Memoization:** Simple (`@cache ||= compute`) works only if result is truthy. Safe version uses `defined?(@cache)` for nil/false results.
- **Batched DB operations:** Avoid loading all records into memory — use `in_batches` or `find_each`.

### Method Ordering and File Layout

Lay out a class top-to-bottom so a reader descends one abstraction level at a time (stepdown layout). Element order:

1. `extend` / `include` / `prepend`
2. Constants
3. `attr_*` readers/writers and class macros (`has_many`, `validates`, `scope`)
4. `def initialize`
5. Public methods — highest-level entry points first
6. `protected`
7. `private` helpers — grouped by abstraction altitude

**Breadth-first by altitude**, not depth-first by caller. Keep every method at one altitude next to its siblings, then the helpers they call, then the helpers those call.

```ruby
# Good — breadth-first by altitude: stages cluster, then their helpers
def process; validate; charge; notify; end   # altitude 1

private

def validate; end                            # altitude 2: stages together
def charge;   end
def notify;   end

def verify_customer; end                      # altitude 3: helpers together
def submit_payment;  end
```

---

## OOP Design (Sandi Metz Rules)

Apply Sandi Metz's four rules for maintainable object-oriented code:

1. **Classes can be no longer than 100 lines of code** (actual code, excluding comments, blanks, and `end`). Over 200 lines is severe — extract related methods into new classes and apply Single Responsibility Principle.
2. **Methods can be no longer than 5 lines of code** (actual code, excluding def/end). Over 10 lines is severe — extract sub-methods with descriptive names and apply Composed Method pattern.
3. **Pass no more than 4 parameters into a method** (excluding `&block`). Use Parameter Object or Builder pattern for complex construction.
4. **Controllers can instantiate only one object** (per action). Extract service objects or use cases for complex orchestration.

**Prioritize violations:** Long classes and methods are highest priority. Controller violations are medium. Borderline cases in tests, config, or DSLs are acceptable.

**Use static analysis tools:**
- RuboCop: Configure `Metrics/MethodLength`, `Metrics/ClassLength`, `Metrics/ParameterLists`
- Reek: Detects code smells including LongMethod, LargeClass, LongParameterList
- flog: Measures method complexity
- flay: Detects code duplication

---

## Rails — Models

Models own all domain logic. They provide clean interfaces and hide implementation details.

### Core Principles

- **Business logic lives in models**, not controllers. Models own ALL domain logic.
- **Clean interfaces:** Expose intent-based methods, hide implementation. Send messages to objects — never reach into their associations.
- **Pass objects, not IDs:** Method signatures accept domain objects.
- **Compose with concerns:** Use namespaced concerns — `Card::Closeable` in `app/models/card/closeable.rb`.
- **State records over booleans:** Use `has_one :closure`, not `closed: boolean`, for audit trail (preserves who/when context). Binary state = dedicated record. Parent uses `has_one` with `dependent: :destroy`. Query with `joins(:closure)` and `where.missing(:closure)`.

### Clean Interface Examples

```ruby
# RIGHT — clean interface
user.bookmarked?(academy)
user.bookmark(academy)

# Model exposes intent-based methods
class User < ApplicationRecord
  def bookmarked?(academy)
    academy_bookmarks.exists?(academy: academy)
  end

  def bookmark(academy)
    academy_bookmarks.find_or_create_by(academy: academy)
  end
end
```

### Guidelines

- Use scopes with consistent naming: `for_` prefix for `belongs_to` filters, `with_` prefix for joins/includes/booleans, `order_by_` prefix for ordering.
- Avoid adding lifecycle logic via ActiveRecord callbacks for new features — use explicit method calls instead. Never use callbacks for external side effects (emails, APIs).
- Use counter caches for frequently accessed counts.
- Organization: constants → associations → validations → scopes → callbacks → public methods → private methods.

### Common Model Mistakes

- Anemic models — business logic belongs in models, not controllers
- Leaking implementation — provide clean interface methods instead
- Callback hell — prefer explicit method calls
- N+1 queries — use counter_cache, includes, eager loading
- Boolean state columns — use a state record for context

---

## Rails — Controllers

Controllers are thin request handlers. They authorize, delegate to models, and respond — nothing more.

### Core Principles

- **Thin controllers:** No business logic. Delegate to models.
- **Authorize everything:** Every action MUST call `authorize` (Pundit). No exceptions.
- **RESTful:** 7 standard actions, one controller per resource.
- **CRUD for state transitions:** `resource :closure` not `post :close` (create enables, destroy disables).
- **No exception control flow:** Let exceptions propagate.
- **No raw SQL:** ActiveRecord query methods or Arel only.

### Authorization (Pundit)

```ruby
def create
  @article = Article.new(article_params)
  authorize @article                    # BEFORE the action
  @article.save!
  redirect_to @article
end

def index
  authorize Article                     # Class, not instance
  @articles = policy_scope(Article)
end
```

### State Record Controllers

```ruby
resources :cards do
  resource :closure, only: %i[create destroy]
end

# app/controllers/closures_controller.rb
class ClosuresController < ApplicationController
  def create
    authorize @card, :close?
    @card.close
  end

  def destroy
    authorize @card, :reopen?
    @card.reopen
  end
end
```

---

## Rails — Migrations

Every migration must be safe, reversible, and data-aware.

### Core Principles

- **Always reversible:** Every migration must roll back cleanly. Test rollbacks.
- **Consider existing data:** Tables have real rows in production. Never use `null: false` without a default on an existing table.
- **Index foreign keys:** Every `_id` column gets an index. No exceptions. Use `add_reference` with `foreign_key: true` for auto-indexing.
- **Strong types:** Use `decimal` (not float) for money with `precision: 10, scale: 2`. Use `jsonb` (not `json`) — jsonb is indexable.

### Dangerous Operations

- **Remove column:** First add `self.ignored_columns = [:col]`, deploy, then remove.
- **Rename column:** Add new column, backfill, deploy, remove old. Never use `rename_column` on production tables.
- **Large table indexes:** Add concurrently using `disable_ddl_transaction!` and `algorithm: :concurrently`.
- **Batch large updates:** Use `in_batches(of: 1000)` — never `update_all` on millions of rows.

---

## Rails — Testing (RSpec)

Tests verify behavior, not implementation. Real data, real objects, pristine output.

### Core Principles

- **Never test mocked behavior** — If you mock it, you're not testing it.
- **No mocks in integration tests** — Request/system specs use real data. WebMock for external APIs only.
- **Pristine test output** — Capture and verify expected errors; don't let them pollute output.
- **All failures are your responsibility** — Even pre-existing. Never ignore failing tests. Never delete a failing test — fix the root cause.
- **System specs test through the UI** — Every user action must use Capybara interactions, not direct model/controller calls.
- **Aim for 100% line coverage** on business logic and core domain code.
  Use SimpleCov with `minimum_coverage 100` to enforce in CI.

### Spec Types

| Type | Location | Use For |
|------|----------|---------|
| Request | `spec/requests/` | Single action (CRUD, redirects). Never test auth here |
| System | `spec/system/` | Multi-step user flows through the UI. Every action via Capybara |
| Model | `spec/models/` | Public interface + Shoulda matchers |
| Policy | `spec/policies/` | ALL authorization tests belong here |
| Component | `spec/components/` | ViewComponent rendering |

### Factory Rules

- **Explicit attributes:** `create(:company_user, role: :mentor)` not `create(:user)`.
- **Use traits:** `:published`, `:draft` for variations.
- Use factories over fixtures for flexible test data.
- `let` by default; `let!` only when record must exist before test.
- Group related tests with `describe` / `context` blocks.
- Avoid `should` syntax in RSpec — prefer `expect`.
- Test one assertion concept per example.

### System Specs (Non-Negotiable)

```ruby
# System specs test the full user journey through the browser.
# If a user would click it, the spec clicks it.

# RIGHT — click the button in the UI
click_button('Assign to me')

# WRONG — bypassing UI with model call
record.reserve!(user)

# RIGHT — navigate via the UI
click_link('Reviews')

# WRONG — skipping navigation
visit reviews_path
```

Factory setup (creating preconditions) is fine. An initial `visit` to start the flow is fine. Replacing user actions is not.

---

## Rails — Security (Brakeman)

Run Brakeman for static analysis of security vulnerabilities.

### Quick Start

```bash
brakeman                                          # basic scan from Rails root
brakeman -o report.html                           # HTML report
brakeman -o report.json                           # JSON for CI/automation
brakeman -w3                                      # high confidence warnings only
brakeman -I                                       # interactive ignore config
brakeman --compare baseline.json                  # compare against baseline
```

### CI/CD Integration

```bash
# Fail build only on high confidence warnings
brakeman -w3 --no-exit-on-error

# Full scan with JSON output
brakeman -o brakeman-report.json --no-exit-on-warn
```

### Filtering

```bash
# Run only specific checks
brakeman -t SQL,CrossSiteScripting

# Skip noisy checks
brakeman -x DefaultRoutes,Redirect
```

### Best Practices

1. Run regularly — integrate into development workflow and CI/CD pipeline.
2. Start with high confidence (`-w3`) to focus on critical issues.
3. Document ignored warnings with notes explaining why they are false positives.
4. Compare scans over time with `--compare` to track security posture.
5. Keep Brakeman updated — security checks improve with each release.

### Warning Types

Brakeman detects 30+ vulnerability types including: SQL Injection, XSS, Command Injection, Mass Assignment, CSRF, Remote Code Execution, Path Traversal, Unsafe Redirects, SSL Verification Bypass.

---

## Background Jobs

- Make jobs idempotent — running them twice should be safe.
- Keep job arguments small (pass record IDs, not objects).
- Set explicit queue names and retry policies.
- Log job start, completion, and failure with structured data.
- Use `sidekiq-cron` or `good_job` for scheduled/recurring jobs.
- Ensure jobs handle transient failures gracefully with exponential backoff.

---

## Quick Reference

| Concept | Right | Wrong |
|---------|-------|-------|
| Constants | `FREEZE_ME = 'val'.freeze` | Unfrozen mutable constants |
| Exception raising | `fail` for new, `raise` for re-raise | `raise` for everything |
| Method chaining | `user&.profile&.avatar_url` or extract | `.try(:profile).try(:avatar_url)` |
| String building | `<<` or `.join` | `+=` in loops |
| Binary state | `has_one :closure` (record) | `closed: boolean` column |
| Controller auth | `authorize @article` in every action | Missing `authorize` calls |
| Migration: null | Add with default first, then `change_column_null` | `null: false` on existing table |
| Migration: rename | Add new, backfill, deploy, remove old | `rename_column` on production |
| Testing | Real objects, real data, test behavior | Mocks pretending to be tests |
| System specs | Click/fill/navigate via Capybara | Model calls bypassing UI |
| Models | Intent-based interface methods | Exposing associations directly |
| Methods | ≤ 5 lines, public interface focused | Long methods, too many params |
| Error handling | Custom exception hierarchy + result objects | `rescue Exception` |

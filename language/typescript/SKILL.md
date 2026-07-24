---
name: typescript
description: "TypeScript and Node.js development patterns. Load when working with .ts, .tsx, .js, .jsx files."
---

# TypeScript / JavaScript Principles

This skill provides TypeScript and JavaScript-specific coding principles.

## TypeScript style

- Prefer types over interfaces for unions, intersections, and mapped types.
- Use interfaces for object shapes that may be extended or implemented.
- Enable `strict` mode in tsconfig — no implicit any, no unchecked indexed
  access.
- Use `as const` for literal types and enum-like constants.
- Avoid `any` — use `unknown` and narrow with type guards.
- Use `readonly` for immutable properties and arrays.
- Use discriminated unions over optional fields for state machines.

## React / Vue patterns

- Keep components small and focused on a single responsibility.
- Lift state up only as far as needed — avoid prop drilling with context
  or a state library.
- Use hooks (React) or composables (Vue) for reusable logic, not mixins
  or HOCs.
- Memoise expensive computations with `useMemo` / `computed`.
- Use keys on list items for stable identity.
- Co-locate styles, tests, and stories with components.

## Async patterns

- Prefer `async/await` over raw `.then()` chains.
- Use `Promise.all` for independent concurrent work, not sequential awaits.
- Handle promise rejections — no dangling promises.
- Use `AbortController` for cancellable fetch requests.
- Time out external API calls rather than hanging indefinitely.

## Testing (Jest / Vitest)

- Use `describe` + `it` blocks for organisation.
- Prefer `test` for simple cases, `it` for behaviour descriptions.
- Use `beforeEach` for shared setup, but be explicit about what is shared.
- Mock at the module boundary, not inside the implementation.
- Use testing-library queries by role/text for accessible tests.
- Avoid snapshot tests for large or frequently changing structures.

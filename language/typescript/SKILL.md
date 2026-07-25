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

### General
- Keep components small and focused on a single responsibility.
- Co-locate styles, tests, and stories with components.
- Prefer composition over boolean props (see `.ai/component-architecture.md`).
- Use compound components with shared context for complex UI.
- Children over renderX props — children are more composable and type-safe.

### Performance — waterfalls (CRITICAL)
- Use `Promise.all()` for independent async operations — don't create waterfalls.
- Defer `await` into branches where the result is actually used.
- Start promises early in API routes and event handlers.
- Check cheap synchronous conditions before awaiting remote values.

### Performance — bundle size (CRITICAL)
- Import directly, avoid barrel files — barrel imports prevent tree-shaking.
- Use dynamic imports for heavy components (`next/dynamic` or `lazy()`).
- Defer third-party scripts to after hydration.
- Preload on hover/focus for anticipated navigation.

### Performance — server-side (HIGH)
- Use `React.cache()` for per-request data deduplication.
- Use bounded LRU cache for cross-request caching (not unbounded Map).
- Minimise data passed to client components (avoid large serialised payloads).
- Restructure to parallelise data fetching in nested components.

### Performance — re-renders (MEDIUM)
- Memoise expensive components with `React.memo`.
- Hoist default non-primitive props outside the component for stable references.
- Derive state during render, not in `useEffect`.
- Use functional `setState(prev => ...)` for stable callbacks.
- Use `startTransition` for non-urgent state updates.
- Use `useDeferredValue` for expensive derived state.
- Use refs for transient values that don't need re-renders.

### React 19
- `forwardRef` no longer needed — `ref` is a regular prop.
- `use()` can read context in conditionals and early returns.
- Use `after()` for non-blocking operations after the response.

### Vue
- Use composables for reusable logic, not mixins or HOCs.
- Memoise expensive computations with `computed`.
- Use keys on list items for stable identity.
- Lift state up only as far as needed — avoid prop drilling.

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
- **Aim for 100% line coverage** on business logic and core domain code.
  Enforce via vitest config: `lines: 100` in vitest.config.ts.

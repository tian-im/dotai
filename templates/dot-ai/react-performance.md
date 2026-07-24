# React Performance Principles

Performance optimization guidelines for React and Next.js applications. Complements the general performance principles in `.ai/performance.md`.

**Core principle:** Profile before optimising. Guesses about performance bottlenecks are frequently wrong. Measure first, optimise second.

---

## Rule Categories by Priority

| Priority | Category | Impact |
|----------|----------|--------|
| 1 | Eliminating Waterfalls | CRITICAL |
| 2 | Bundle Size Optimization | CRITICAL |
| 3 | Server-Side Performance | HIGH |
| 4 | Client-Side Data Fetching | MEDIUM-HIGH |
| 5 | Re-render Optimization | MEDIUM |
| 6 | Rendering Performance | MEDIUM |
| 7 | JavaScript Performance | LOW-MEDIUM |
| 8 | Advanced Patterns | LOW |

Categories are ordered by impact. Fix higher-priority issues first.

---

## 1. Eliminating Waterfalls (CRITICAL)

### Parallelise independent operations
Use `Promise.all()` for independent async operations. Sequential awaits on unrelated data create unnecessary waterfalls.

```typescript
// ❌ Sequential — creates waterfall
const user = await fetchUser(id);
const posts = await fetchPosts(id);

// ✅ Parallel — independent fetches run concurrently
const [user, posts] = await Promise.all([
  fetchUser(id),
  fetchPosts(id),
]);
```

### Defer awaits to where they're used
Move `await` into branches where the result is actually needed. Don't block earlier code that doesn't need the data.

```typescript
// ❌ Blocks rendering before it's needed
const data = await fetchData();
return <Expensive render={<Component data={data} />} />;

// ✅ Defer — render shell immediately, suspend where data is consumed
return <Suspense fallback={<Skeleton />}>
  <Component />
</Suspense>;
```

### Check cheap conditions before awaiting
Test synchronous guard conditions (auth, feature flags, cache) before awaiting expensive remote values.

### Start promises early in API routes
Begin fetching data as early as possible — before middleware, validation, or serialisation — so the promise is already in flight when it's needed.

---

## 2. Bundle Size Optimization (CRITICAL)

### Avoid barrel imports
Import directly from the module file rather than re-exporting barrel files. Barrel files prevent tree-shaking and create broad bundle traces.

```typescript
// ❌ Barrel import — pulls in entire module
import { Button } from '../components';

// ✅ Direct import — only the module you need
import { Button } from '../components/Button';
```

### Use dynamic imports for heavy components
Lazy-load components that are below the fold, route-specific, or only used conditionally.

```typescript
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('./HeavyChart'), {
  loading: () => <ChartSkeleton />,
});
```

### Defer third-party scripts
Load analytics, logging, and non-critical third-party scripts after hydration. Use `dynamic imports` or `next/script` with `afterInteractive`.

### Preload on hover/focus
For anticipated navigation (links, buttons), preload the target module on hover/focus for perceived instant transitions.

---

## 3. Server-Side Performance (HIGH)

### Authenticate server actions like API routes
Server actions have the same security model as public API routes. Validate authentication and authorisation explicitly.

### Use React.cache() for per-request deduplication
When the same data is fetched in multiple places during a single request, wrap the fetch with `React.cache()` to deduplicate.

```typescript
import { cache } from 'react';

export const getUser = cache(async (id: string) => {
  const user = await db.user.findUnique({ where: { id } });
  return user;
});
```

### Use LRU cache for cross-request caching
For expensive, stable computations, cache results with a bounded LRU cache — not an unbounded Map that leaks memory.

### Minimise client component serialization
Only pass the minimum data needed by client components. Avoid passing large objects, full database rows, or derived data that can be computed server-side.

### Parallelise nested data fetching
When rendering a list, fetch data for each item in parallel using `Promise.all` over the items, not sequentially.

### Use after() for non-blocking operations
For logging, analytics, or cache-warming that doesn't affect the response, schedule it with `after()` to avoid blocking the response.

---

## 4. Client-Side Data Fetching (MEDIUM-HIGH)

### Deduplicate requests
Use SWR, React Query, or similar libraries for automatic request deduplication. These prevent multiple components from triggering duplicate network requests for the same data.

### Deduplicate global event listeners
Avoid registering the same event listener (scroll, resize, online/offline) from multiple components. Centralize in a single provider or hook.

### Use passive event listeners
For scroll and touch events, use passive listeners to avoid blocking the main thread.

```typescript
// ✅ Passive — browser can scroll immediately
window.addEventListener('scroll', handler, { passive: true });
```

### Version localStorage schemas
When persisting data to localStorage, include a schema version. This allows safe migration when the data shape changes.

---

## 5. Re-render Optimization (MEDIUM)

### Defer state reads from callbacks
Don't subscribe to state that's only used in callbacks or event handlers. Use a ref or a functional update instead.

### Memoise expensive components
Extract expensive computations into memoised components with `React.memo`. Pass only the props that actually change.

```typescript
const ExpensiveList = React.memo(function ExpensiveList({ items }: Props) {
  return items.map(item => <ExpensiveRow key={item.id} item={item} />);
});
```

### Hoist default non-primitive props
Objects and arrays created inline create new references every render. Hoist them outside the component or use `useMemo`.

```typescript
// ❌ New object every render — breaks memo
<ExpensiveList items={ITEMS} />

// ✅ Hoisted — stable reference
const DEFAULT_ITEMS = ['a', 'b', 'c'];
```

### Use primitive dependencies in effects
Avoid objects and arrays as effect dependencies — they change every render. Use individual primitive values instead.

### Derive state during render, not in effects
Computed values should be derived during render, not in `useEffect`. Effects are for synchronisation, not computation.

### Use functional setState for stable callbacks
```typescript
// ❌ Closure over stale state
setCount(count + 1);

// ✅ Always uses latest state
setCount(prev => prev + 1);
```

### Use startTransition for non-urgent updates
Mark low-priority state updates with `startTransition` to keep the UI responsive during expensive re-renders.

### Use useDeferredValue for expensive derived state
Defer re-rendering expensive lists or computed values to keep input interactions responsive.

```typescript
const deferredQuery = useDeferredValue(query);
const filtered = useMemo(
  () => largeList.filter(item => item.name.includes(deferredQuery)),
  [largeList, deferredQuery]
);
```

---

## 6. Rendering Performance (MEDIUM)

### Use content-visibility for long lists
For lists with many items, use `content-visibility: auto` to skip rendering off-screen content.

```css
.list-item {
  content-visibility: auto;
  contain-intrinsic-size: 100px;
}
```

### Extract static JSX outside components
JSX that doesn't depend on props or state should be defined outside the component to avoid re-creating it on every render.

### Use ternary for conditional rendering
Prefer ternary (`condition ? <A /> : <B />`) over `&&` for conditionals where the falsy branch matters. The `&&` operator renders falsy values (0, empty string) when the condition is false.

### Use inline script for client-only initial data
When data is only needed on the client, inline it as a script tag during SSR to avoid a hydration flicker.

### Use React DOM resource hints
Preload critical resources (fonts, images, scripts) using React DOM's resource hint APIs rather than manual `<link>` tags.

---

## 7. JavaScript Performance (LOW-MEDIUM)

### Build Maps for repeated lookups
When repeatedly looking up items by a key, build a Map once instead of using `Array.find()` in a loop.

```typescript
// ❌ O(n²) — linear scan per item
items.forEach(item => {
  const match = allItems.find(x => x.id === item.refId);
});

// ✅ O(n) — hash map lookup
const map = new Map(allItems.map(x => [x.id, x]));
items.forEach(item => {
  const match = map.get(item.refId);
});
```

### Batch DOM CSS changes
Group CSS changes via class toggles or `cssText` rather than setting individual style properties.

### Cache computed results
Use module-level Maps to cache expensive pure function results (memoisation).

### Combine filter/map into one loop
When filtering then mapping, use `flatMap` to do both in a single pass.

```typescript
// ❌ Two passes
const active = items.filter(x => x.active).map(x => x.name);

// ✅ Single pass
const active = items.flatMap(x => x.active ? [x.name] : []);
```

### Use Set/Map for O(1) lookups
Replace `Array.includes()` on large arrays with `Set.has()` for constant-time lookups.

### Use toSorted() for immutable sorting
Prefer `toSorted()` (which returns a new array) over mutating `sort()`.

### Defer non-critical work
Use `requestIdleCallback` to schedule non-urgent work during browser idle time.

---

## Rationalization table

| Excuse | Reality |
|--------|---------|
| "Premature optimisation is the root of all evil" | Building waterfalls and bundling entire libraries is not premature — it's architectural debt. Profile first, but fix known anti-patterns. |
| "It works fine in development" | Dev environment has different latency, bundle sizes, and data volumes. Test against realistic conditions. |
| "I'll optimise when it becomes a problem" | Architectural patterns (waterfalls, serialization) are hard to retrofit. Design for performance from the start. |
| "React 19 will fix this automatically" | The React Compiler helps, but it can't eliminate waterfalls, unbundled imports, or unnecessary serialisation. |

---

## Verification checklist

Before marking a React performance fix as complete:

- [ ] Measured the bottleneck with profiling tools (React DevTools, Lighthouse, Web Vitals)
- [ ] Applied the fix and re-measured to confirm improvement
- [ ] Higher-priority categories fixed before lower-priority ones
- [ ] Changes don't break existing functionality or tests
- [ ] No new unnecessary re-renders introduced
- [ ] Bundle size impact verified (before/after)

---

## See also

- `.ai/performance.md` — General performance and caching principles
- `.ai/component-architecture.md` — Component composition and API design patterns
- Language skill `typescript` — TypeScript and React patterns loaded by the agent

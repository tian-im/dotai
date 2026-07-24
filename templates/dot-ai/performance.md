# Performance Principles

Guidelines for writing performant and scalable code.

---

## Mindset

- **Measure before optimising**. Guesses about performance bottlenecks are
  frequently wrong. Profile first, optimise second.
- **Prefer clarity over micro-optimisation**. Readable code is easier to
  profile and tune later. Only reach for optimisations when profiling
  shows a real bottleneck.
- **Establish a baseline**. Record current performance metrics before
  making changes so you can measure impact.

---

## Database performance

- Use indexes on columns used in `WHERE`, `JOIN`, and `ORDER BY` clauses.
- Avoid N+1 queries: eager-load associations in ORMs.
- Use pagination for queries that return many rows (cursor-based is
  preferred over offset-based for large datasets).
- Batch database operations in transactions rather than individual queries
  in a loop.
- Query only the columns you need (`SELECT id, name` not `SELECT *`).
- Use database-side aggregations (COUNT, SUM, GROUP BY) rather than loading
  rows into memory to count them.
- Set statement timeouts to prevent runaway queries.

## API performance

- Use pagination for list endpoints (cursor-based for large, offset-based
  for small or ordered).
- Enable response caching (ETags, `Last-Modified`) where appropriate.
- Compress responses (gzip / brotli) for large payloads.
- Use asynchronous processing for expensive or non-critical work (queues,
  background jobs).
- Consider GraphQL or field selection to let clients request only the data
  they need.

## Frontend performance

- Lazy-load routes, components, and images that are not immediately visible.
- Minimise bundle size: tree-shake unused code, code-split by route.
- Debounce or throttle expensive event handlers (search input, resize,
  scroll).
- Virtualise long lists (only render visible items).
- Cache API responses and computed values where freshness permits.

## Caching strategy

- Cache aggressively but invalidate correctly.
- Prefer HTTP caching (CDN, reverse proxy) for public content.
- Use in-process caching for repeated computations within a request.
- Use a distributed cache (Redis, Memcached) for shared, cross-process
  data.
- Set explicit TTLs on all cached data. No TTL = eventual stale data leak.
- Include cache keys in metrics to monitor hit ratios.

## Observability

- Add timing instrumentation to critical paths.
- Log query duration, external API latency, and rendering time.
- Monitor p50/p95/p99 latencies, not just averages.
- Set up alerts for regressions before they reach production.

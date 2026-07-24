# API Design Principles

Generic guidelines for REST and GraphQL API design. Adapt naming conventions
and status codes to your project's style guide.

---

## REST API

### URL structure
- Use nouns for resources (`/users`, `/orders`), not verbs (`/getUsers`).
- Use plural nouns for collections (`/users`, not `/user`).
- Nest related resources (`/users/:id/orders`).
- Use kebab-case for multi-word paths (`/order-items`).
- Version via header or prefix (`Accept: application/vnd.api+json;version=1`
  or `/api/v1/`).

### HTTP methods

| Method   | Purpose                        | Idempotent | Safe |
| -------- | ------------------------------ | ---------- | ---- |
| `GET`    | Retrieve a resource            | Yes        | Yes  |
| `POST`   | Create a resource              | No         | No   |
| `PUT`    | Full replacement of a resource | Yes        | No   |
| `PATCH`  | Partial update of a resource   | No         | No   |
| `DELETE` | Remove a resource              | Yes        | No   |

### Status codes
- `200 OK` — successful GET, PUT, PATCH
- `201 Created` — successful POST
- `204 No Content` — successful DELETE
- `400 Bad Request` — malformed input
- `401 Unauthorized` — missing or invalid authentication
- `403 Forbidden` — authenticated but not permitted
- `404 Not Found` — resource does not exist
- `409 Conflict` — state conflict (duplicate, stale version)
- `422 Unprocessable Entity` — validation errors
- `429 Too Many Requests` — rate limited
- `500 Internal Server Error` — unexpected server error

### Response format
- Use JSON as the default format (`Content-Type: application/json`).
- Wrap data in an envelope for collections: `{ "data": [...], "meta": { "total": 42 } }`.
- Use consistent error format: `{ "error": "message", "code": "ERROR_CODE", "details": {} }`.
- Support pagination with `page` and `per_page` parameters; return `Link` headers.

### Naming
- Use `snake_case` for JSON keys (or follow your project's convention).
- Use descriptive, consistent parameter names.
- Use ISO 8601 for dates and timestamps.

---

## GraphQL API

### Schema design
- Use the GraphQL SDL (Schema Definition Language) to define types.
- Name types as PascalCase (`User`, `OrderItem`), fields as camelCase
  (`firstName`, `createdAt`).
- Use nullable fields by default; mark as non-null (`!`) only when the field
  is guaranteed to always have a value.
- Use enums for fields with a fixed set of values.
- Use interfaces or unions for polymorphic relationships.

### Queries
- Expose root query fields for top-level resources (`users`, `user(id:)`).
- Support filtering, sorting, and pagination consistently across list fields.
- Use connection/edge pattern for paginated lists (Relay spec).

### Mutations
- Use verb-noun naming: `createUser`, `updateOrder`, `deleteProduct`.
- Input types use `Input` suffix: `CreateUserInput`.
- Return a payload type with the mutated object and any client-visible
  errors: `{ user, errors }`.
- One mutation = one logical action. Do not create mega-mutations.

### Common conventions
- Deprecate fields with the `@deprecated(reason:)` directive, never remove
  them abruptly.
- Limit query depth and complexity to prevent abusive queries.
- Use DataLoader or similar batching to avoid N+1 queries.
- Authorise at the field resolver level, not just the query root.

---

## General principles

- **Backward compatibility**: Do not break existing clients. Add fields
  rather than removing them. Deprecate before removing.
- **Consistent errors**: Users of your API should be able to parse errors
  programmatically.
- **Rate limiting**: Protect your API with rate limits and communicate them
  via headers (`X-RateLimit-*`).
- **Documentation**: Every endpoint or mutation should have a description.
  Auto-generate reference docs from your schema/code.
- **Versioning**: Avoid breaking changes. When unavoidable, version explicitly
  and support old versions for a defined deprecation window.

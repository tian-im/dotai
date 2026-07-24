# Security Principles

This file provides security guidelines for writing code. Apply these when
working on authentication, authorisation, data handling, or any
security-sensitive path.

---

## Authentication

- Use established auth frameworks and libraries — do not roll your own
  cryptography or session management.
- Store passwords using a strong, slow hashing algorithm (bcrypt, argon2).
- Use short-lived tokens with refresh flows rather than long-lived sessions.
- Invalidate tokens and sessions on logout, password change, and privilege
  change.
- Implement account lockout after repeated failed login attempts.
- Require confirmation for email / identity changes.

## Authorisation

- Check permissions at every layer (API gateway, controller, service,
  data access) — never rely on a single gate.
- Default to **deny**: whitelist allowed actions rather than blacklist
  forbidden ones.
- Use role-based or permission-based checks consistently; avoid inline
  ad-hoc checks.
- Test the full authorisation matrix (authorized, unauthorized, anonymous,
  admin) for every endpoint.

## Input validation

- Validate, sanitize, and constrain all user input on the server side.
  Client-side validation is convenience, not security.
- Use parameterized queries or an ORM to prevent SQL injection.
- Escape output contextually (HTML, JSON, SQL, shell) to prevent injection
  attacks.
- Use a CSP (Content Security Policy) to mitigate XSS.
- Validate file uploads: check type, size, and content; store outside the
  web root.

## Data protection

- Encrypt sensitive data at rest and in transit (TLS for transport).
- Do not log secrets, tokens, passwords, PII, or financial data.
- Use environment variables or a secrets manager for credentials — never
  hard-code them.
- Apply least-privilege access to databases and third-party services.
- Implement rate limiting on authentication endpoints and public APIs.

## Dependencies

- Keep dependencies up to date.
- Review new dependencies for license compatibility, maintenance status,
  and known vulnerabilities.
- Pin dependency versions in lockfiles to prevent unexpected supply-chain
  changes.
- Run automated dependency scanning (Dependabot, Snyk, etc.) regularly.

## Secure defaults

- Disable debug endpoints, admin panels, and dev routes in production.
- Set secure, HttpOnly, SameSite flags on cookies.
- Use HTTPS-only for all cookies.
- Expose minimal information in error messages (no stack traces, no
  internal paths).
- Use the principle of least privilege for service accounts and API keys.

## Incident response

- Log security-relevant events (logins, permission changes, failed access
  attempts) with structured, tamper-evident logs.
- Have a documented process for reporting and responding to security
  incidents.

---

## Authoritative sources

For the full picture, consult:

- OWASP Top 10 (https://owasp.org/www-project-top-ten/)
- OWASP Cheat Sheet Series (https://cheatsheetseries.owasp.org/)
- Your project's secure coding guidelines (if any)

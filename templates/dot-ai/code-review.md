# Code Review Principles

This file provides a methodology for conducting code reviews. It applies to
both reviewing others' changes and self-reviewing your own work before
submission.

---

## Review methodology

Work through these layers **in order** when reviewing any change:

### 1. Scope and intent
Understand what the change is trying to do **before** evaluating how it does
it. Read the PR/MR description, linked issues, and commit messages first.

### 2. Architecture
Does the approach fit the codebase's established patterns? Does it introduce
technical debt that will compound over time? Would a simpler or more modular
design work?

### 3. Blockers
Issues that must be fixed before merging:
- Regressions or broken existing functionality
- Security vulnerabilities (injection, auth bypass, data exposure)
- Missing or incorrect error handling
- Insufficient test coverage for the change
- Violation of project patterns or conventions
- Unreachable code, dead code paths, or resource leaks

If you find a blocker, stop the review at this layer and **Request Changes**
— do not pile on nitpicks before the foundation is solid.

### 4. Improvements
Non-blocking but meaningful suggestions worth making:
- Performance optimisations for hot paths
- Readability improvements (naming, structure)
- Additional edge-case handling that isn't critical
- Logging or observability that would aid debugging

Label these explicitly so the author knows they are optional.

### 5. Nitpicks
Style preferences, cosmetic nits, and minor inconsistencies:
- Formatting that differs from project conventions
- Variable names you personally would choose differently
- Comment phrasing

**Label every nitpick as `(nit)`** so the author knows it's non-blocking.
Do not hold up a merge over nitpicks alone.

---

## Verdict

| Condition                            | Verdict                      |
| ------------------------------------ | ---------------------------- |
| Any blocker present                  | **Request Changes**          |
| Nitpicks only (no blockers)          | **Approve**                  |
| No issues at all                     | **Approve**                  |

Do not approve with unresolved blockers. Do not block on nitpicks.

---

## Minimal change principle

Prefer the **smallest change that correctly solves the problem**. When
reviewing, flag unnecessary scope creep — changes to files or layers not
required for the fix add risk without benefit.

If a change touches more than what the task requires, question whether each
additional change is genuinely load-bearing for the fix.

---

## Review process

### For authors
- Keep PRs focused and small (aim for ~200 lines)
- Self-review before requesting others
- Add inline comments for non-obvious decisions, linting rule changes,
  benchmarking results, or links to relevant context
- Run tests and lint before requesting review
- Re-request review once all feedback is addressed
- Post a summary note after addressing feedback ("Ready for another look")

### For reviewers
- Use conventional comment labels to convey intent:
  - **`(blocking)`** — must fix before merge
  - **`(non-blocking)`** — suggestion, author's discretion
  - **`(nit)`** — minor style preference
- When only non-blocking suggestions remain, approve rather than wait
- Review in order of domain specificity first (expert reviewers before
  generalists, when multiple are assigned)
- If stuck on reproducing a bug, ask the author for targeted runtime
  observations rather than speculating through code alone

### For both
- Do not merge during a reviewer's OOO / PTO
- Respect the author's branch ownership — do not push to their branch
  without asking

---

## Pre-merge checklist

Before merging a PR, verify each applicable item:

- [ ] Tests added or updated for the change
- [ ] Documentation updated (API docs, README, inline comments)
- [ ] Changelog entry added (if user-facing or breaking)
- [ ] UI changes include before/after screenshots
- [ ] Security-sensitive changes flagged for review
- [ ] Database migrations checked for reversibility and performance
- [ ] Feature flag added for risky or incomplete behaviour
- [ ] Milestone or version label applied
- [ ] All CI / checks passing

---

## Debugging during review

When a bug resists 1–2 fix attempts, stop speculating through code alone.
Ask the author or user to verify runtime state directly:

- Console output, error logs
- DOM / element inspection for UI bugs
- Network request payloads and responses
- Database query results

Formulate precise questions ("What value does this variable hold at line 42?")
— one targeted observation resolves what many iterations of code guessing
cannot.

---

## Receiving code review

This file covers giving reviews. For guidance on *receiving* review feedback
— how to respond with technical rigour, handle unclear feedback, push back
when appropriate, and avoid performative agreement — see the separate
`.ai/receiving-review.md` file.

Key principles when receiving feedback:
- Verify before implementing; don't assume the reviewer is always right
- Push back with technical reasoning when feedback is incorrect
- No performative agreement ("You're absolutely right!")
- Clarify all unclear items before implementing any of them

---

## Rationalization table for reviewers

| Excuse | Reality |
|--------|---------|
| "I'll review the diff myself instead of dispatching a reviewer" | Reviewing the diff inline burns the context window you need for driving work. Dispatch a reviewer. |
| "Skip review because it's simple" | Simple changes have simple bugs. Review still applies. |
| "Ignore this Critical issue, it's an edge case" | Critical issues block merging by definition. Fix them. |
| "I'll approve with minor blockers and trust the author" | Do not approve with unresolved blockers. Request changes or fix them. |
| "The author will fix this later" | If it's worth mentioning, it's worth blocking on — or it's a nitpick. Don't defer. |

---

## Red Flags for reviewers

- Approving with unresolved blockers
- Nitpicking without also approving (if no blockers found)
- Skipping review because "it's urgent"
- Piling on suggestions after finding a blocker (fix the blocker first)
- Using vague or non-actionable feedback ("this could be better")

**All of these mean: stop and re-read the review methodology above.**

---

## Security-sensitive changes

Changes touching any of the following require extra scrutiny:

- Authentication and session management
- Authorization and permission checks
- Token handling (API keys, JWTs, OAuth)
- File uploads and path traversal
- User input sanitisation
- Encryption and secrets management
- Dependency updates (especially lockfiles)

When in doubt, request a dedicated security review.

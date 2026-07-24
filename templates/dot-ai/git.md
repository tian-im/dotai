# Git Workflow Principles

This file provides guidelines for commit hygiene, branch naming, and changelog
practices. Follow these rules when creating branches, writing commits, or
preparing changes for review.

---

## Branch naming

Use a consistent naming convention so branches are identifiable by purpose.

### Allowed characters
Lowercase letters, numbers, hyphens (`-`), underscores (`_`). No spaces. No
uppercase. No 40-character hexadecimal strings (they conflict with Git commit
hashes).

### Recommended prefixes

| Prefix           | Purpose                   |
| ---------------- | ------------------------- |
| `feature/`       | New features              |
| `fix/`           | Bug fixes                 |
| `docs/`          | Documentation-only        |
| `refactor/`      | Code restructuring        |
| `chore/`         | Tooling, CI, dependencies |
| `experiment/`    | Exploration / spikes      |
| `<issue-id>-`    | Issue-linked changes      |

Add a `-docs` suffix for documentation-only variants (e.g.,
`<issue-id>-description-docs`).

Documentation-only branches often trigger faster CI — use them when nothing
but docs changes.

---

## Commit messages

### Subject line (required)

- **72 characters maximum**
- Start with a capital letter
- No period at the end
- Minimum 3 words
- **Imperative mood**: "Add feature", not "Added feature" or "Adding feature"
- No emojis

Allowed prefixes: `[API]`, `chore:`, `docs:`, and similar category prefixes
before the subject.

### Body (conditional)

Required when the commit changes 30+ lines across 3+ files, or when the
change needs rationale.

- Separate from subject with one blank line
- **72 characters maximum per line**
- Explain **why** the change is being made, not **what** it does
- Include links to related issues or discussions

```
Short subject line (72 chars max)

A longer explanation of why this change is needed, what
constraints it operates under, and any design trade-offs
that were considered.

Resolves https://github.com/org/repo/issues/1234
```

### Issue and pull request references

Use full URLs, not short references. Short references (`#123`, `!123`, `@123`)
are ambiguous outside the platform they were created on.

- Correct: `Resolves https://github.com/org/repo/issues/1234`
- Incorrect: `Resolves #1234`

---

## Commit trailers

Some projects use `Signed-off-by:`, `Co-authored-by:`, or custom trailers
(e.g., `Changelog:`). Follow your project's convention.

Trailers go at the end of the body, one per line, in alphabetical order by
key name:

```
Changelog: added
Co-authored-by: Name <email>
Signed-off-by: Name <email>
```

---

## Commit granularity

Each commit should represent **one coherent concern** with a single review
context and a clean rollback profile. A reviewer should be able to evaluate
a commit without needing to understand changes in sibling commits.

When a change spans multiple concern types, split **proactively** — before
the first commit, not after a reviewer flags it.

### Common concern boundaries

| Concern           | What it contains                                                           |
| ----------------- | -------------------------------------------------------------------------- |
| Documentation     | README, guides, changelogs, API docs — standalone doc changes              |
| Schema / migration| Database migrations, type definitions — always isolated                     |
| Implementation   | The functional change: models, services, APIs, components, business logic |
| Tests             | Specs for the implementation — travel with the implementation commit       |
| Tooling / scripts | CI config, build tooling, lint rules, dependency updates                   |
| Wiring            | Routes, feature flags, registries, initializers                            |

The test: **Could this commit be reverted independently without breaking the
others?** If not, split further.

---

## Integration workflow

### Rebase, not merge
When integrating parallel branches into an integration branch, use
`git rebase` rather than `git merge`. Rebase produces a clean, linear
history without merge commits. Merge commits add noise and make targeted
rollbacks harder to reason about.

### Post-integration validation
After rebasing or merging parallel branches, run the full validation suite
(tests, linting, type-checking) before declaring work complete. Do not move
to the next phase or open a PR until all checks pass. Catching failures per
stream is cheaper than discovering them after everything is merged.

---

## Changelog conventions

When a project uses changelog trailers or conventional commits, follow these
guidelines.

### Changelog types

| Type         | When to use                                            |
| ------------ | ------------------------------------------------------ |
| `added`      | New features, API endpoints, public types              |
| `changed`    | Breaking or notable changes to existing behavior       |
| `fixed`      | Bug fixes                                              |
| `deprecated` | Features or APIs being phased out                      |
| `removed`    | Features or APIs removed                               |
| `security`   | Security fixes (may be embargoed)                      |
| `performance`| Performance improvements                               |
| `other`      | Internal changes that don't fit above                  |

### When to include
- User-facing changes
- API changes
- Breaking changes
- Security fixes
- Database migrations

### When to skip
- Internal refactoring only
- Test-only changes
- Documentation-only changes
- Development tooling changes
- Changes gated behind a default-off feature flag

### Feature flag changelog

| Scenario                                                          | Type    |
| ----------------------------------------------------------------- | ------- |
| Removing default-off flag, keeping the new feature                | added   |
| Removing default-off flag, removing the new feature (rollback)    | other   |
| Removing default-on flag, keeping the feature (cleanup)           | other   |
| Removing default-on flag, reverting to old behavior               | removed |

# Pull Request / Merge Request Guidelines

This file covers how to prepare, describe, and submit PRs/MRs for review.

---

## PR description

A good description answers three questions:

1. **What** does this change do?
2. **Why** is it needed (link to issues, bugs, user feedback)?
3. **How** was it tested?

### Structure

```markdown
## Summary
Brief description of the change.

## Related issues
- Resolves https://github.com/org/repo/issues/1234
- Related to https://github.com/org/repo/issues/5678

## Testing
- [ ] Unit tests added / updated
- [ ] Integration tests added / updated
- [ ] Manual testing steps described

## Screenshots
(if UI changes)
| Before | After |
|--------|-------|
| ...    | ...   |
```

---

## Pre-submission checklist

Before opening a PR, verify each predicate that applies:

### Changelog
- Add a changelog entry for any user-facing change, or explicitly decide it is
  unnecessary.

### Tests
- Add or update tests for code changes. Recommended for documentation changes
  that ship code examples.

### Documentation
- Update documentation when behaviour, API surface, configuration, or UI
  changes.

### Screenshots
- Attach before/after screenshots for visible-UI changes.

### Security review
- Request a security review for changes touching authentication, session
  handling, dependency lockfiles, or other security-sensitive paths.

### Database review
- Request a database review for migrations, schema changes, or query changes
  against large tables.

### Feature flag
- Put non-trivial or risky behaviour changes behind a feature flag with a
  defined rollout plan.

### Milestone / version
- Set the milestone or version label when the PR is likely to land in the
  current release cycle.

### PR type label
- Apply the correct type label (e.g., `feature`, `bug`, `maintenance`,
  `docs`, `chore`).

---

## PR size and structure

- Aim for approximately 200 lines per PR to reduce cognitive load and review
  time.
- If a PR touches multiple concern boundaries, split it (see `.ai/git.md`
  for commit granularity).
- Split by ownership domain when a PR touches code owned by different teams,
  to parallelize reviews.
- Use stacked diffs for sequential, dependent changes.

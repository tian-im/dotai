# Documentation Principles

Guidelines for writing and maintaining project documentation.

---

## Why documentation matters

Good documentation:
- Reduces onboarding time for new contributors
- Clarifies design decisions and trade-offs
- Serves as a reference for users and API consumers
- Answers questions before they are asked in issues

---

## Documentation types

### README
- The first thing a visitor sees. Explain:
  - What the project does
  - How to install / set up
  - Quick-start example
  - Link to full documentation

### API documentation
- Document every public endpoint, function, or type.
- Include: purpose, parameters, return values, errors, examples.
- Keep examples runnable (test them in CI if possible).

### Architecture Decision Records (ADRs)
- Capture significant architectural decisions and their rationale.
- One ADR per decision, in a `docs/adr/` directory.
- Format: Title, Context, Decision, Consequences.

### Contribution guide
- How to set up the development environment.
- Coding conventions, testing requirements, PR workflow.
- Link to this principles directory.

### Changelog
- Summarise user-facing changes per release.
- Use consistent categorisation (Added, Changed, Fixed, Deprecated, Removed).
- Keep a `Unreleased` section at the top for ongoing work.

---

## Writing style

- **Clear over clever**. Write for the reader's understanding, not your ego.
- **Use active voice**. "The API returns a token" not "A token is returned by
  the API."
- **Be concise**. Omit needless words.
- **Use consistent terminology**. Don't call it a "token" in one place and a
  "credential" in another.
- **Link rather than repeat**. When a concept is documented elsewhere, link
  to it instead of paraphrasing (which will drift).
- **Include code examples**. Most readers scan for examples first.

## Markdown conventions

- Use ATX headings (`##`, `###`, not `---` underlines).
- Fence code blocks with language tags for syntax highlighting.
- Use tables for structured comparisons.
- Use lists for sequential steps (numbered) and options (bullets).

---

## Reviewing documentation

Apply the same review layers as code review (see `.ai/code-review.md`):
- **Blockers**: factual errors, broken links, misleading instructions
- **Improvements**: unclear phrasing, missing examples, better structure
- **Nitpicks**: minor style preferences

Documentation changes do not require deep technical approval, but accuracy
must be confirmed by someone who understands the feature.

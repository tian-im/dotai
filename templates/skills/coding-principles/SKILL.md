---
name: coding-principles
description: "MUST USE before planning, implementing, refactoring, OR reviewing any code changes. Load domain-specific coding principles relevant to your task. Triggers: review, reviewing, plan, planning, implement, implementing, refactor, refactoring, PR review, code review, design, architecture."
---

# Load Project Principles

Evaluate ALL groups below and load the principles from EVERY group that applies
to your task. Most tasks span multiple groups (e.g., a backend API change may
need API Design, Security, and Testing principles). DO NOT stop after the
first group.

---

**IMPORTANT — process skills take priority over domain skills:**
When multiple groups apply, load process skills first (debugging, design,
verification) — they set the approach — then domain skills (security, API
design, testing) carry it out.

**Workflow:**
- **Git, commits, or branches**: Read .ai/git.md
- **Code review or giving feedback**: Read .ai/code-review.md
- **Receiving code review feedback**: Read .ai/receiving-review.md
- **Pull requests or merge requests**: Read .ai/pull-requests.md
- **Implementation planning**: Read .ai/planning.md

**Process / Methodology:**
- **Design before implementation — any creative or feature work**: Read .ai/design.md
- **Debugging bugs, test failures, or unexpected behaviour**: Read .ai/debugging.md
- **Verifying work before claiming completion**: Read .ai/verification.md

**Security:**
- **Secure coding, vulnerabilities, authentication, data protection**: Read .ai/security.md

**Testing:**
- **Testing patterns, TDD, best practices, test types**: Read .ai/testing.md

**Documentation:**
- **Documentation style, completeness, changelogs**: Read .ai/documentation.md

**API Design:**
- **REST or GraphQL API design and conventions**: Read .ai/api-design.md

**Performance:**
- **Performance, scalability, optimisation**: Read .ai/performance.md
- **React performance, waterfalls, bundle size, re-renders**: Read .ai/react-performance.md

**React / Component Architecture:**
- **Component composition, compound components, React 19 patterns**: Read .ai/component-architecture.md

**Accessibility & UI:**
- **Accessibility, focus states, forms, typography, dark mode, i18n**: Read .ai/accessibility.md

**Feature Flags:**
- **Feature flag usage and lifecycle**: Read .ai/feature-flags.md

---

**Language-specific skills:**

If a language-specific skill is available (loaded as a separate skill by the
opencode agent), also load it when working in that language:

- **Ruby / Rails**: Use skill `ruby` for Ruby 3.x+ idioms, Rails conventions (models, controllers, migrations, testing), OOP design (Sandi Metz rules), and security scanning (Brakeman)
- **TypeScript / JavaScript**: Use skill `typescript` for TS/JS patterns
- **Python**: Use skill `python` for Python patterns
- **Go**: Use skill `go` for Go patterns

The agent will automatically suggest loading the relevant language skill.

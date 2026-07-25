# @dotai/opencode-coding-principles

**Generic coding principles plugin for [opencode](https://opencode.ai).**

Extracts the architecture and conventions from proven systems (including
GitLab's AI configuration) into a reusable, project-agnostic package.

## What it provides

| Component                  | Description                                                    |
| -------------------------- | -------------------------------------------------------------- |
| **Plugin**                 | Registers `principle-search` + `generate-checklist` tools      |
| **`.ai/` instruction files** | 19 modular files: git, code-review, receiving-review, pull-requests, security, testing, debugging, design, planning, verification, documentation, API design, performance, react-performance, component-architecture, accessibility, feature-flags, principles, and more |
| **Routing skill**          | Teaches the AI to load domain-specific principles by task type |
| **Language skills**        | Ruby, TypeScript, Python, Go — selectively installed           |
| **Custom agents**          | `code-reviewer` (read-only), `planner` (plan-only), `docs-writer` |

## Quick start

```bash
# In your project directory
npx @dotai/opencode-coding-principles setup
```

This scaffolds `.ai/`, `.opencode/skills/`, `.opencode/agents/`, and updates
`opencode.json`. Then just run `opencode` — the agent will automatically load
relevant principles based on your task.

### With specific languages

```bash
# Auto-detect, or specify:
npx @dotai/opencode-coding-principles setup --lang ruby --lang typescript
```

## Plugin usage

If you only want the custom tools without the scaffold:

```json
{
  "plugin": ["@dotai/opencode-coding-principles"]
}
```

### Custom tools

- **`principle-search`** — Search relevant coding principles by file path or
  topic. The agent calls this to discover which `.ai/` files to load.
- **`generate-checklist`** — Generate a pre-submission checklist from your
  current git diff. Checks for backend, frontend, migration, test, and docs
  changes and returns relevant items.

## Custom agents

Three agents are created:

| Agent             | Mode      | Permissions            | Purpose                         |
| ----------------- | --------- | ---------------------- | ------------------------------- |
| `code-reviewer`   | subagent  | edit: deny, bash: deny | Analyse code, give feedback     |
| `planner`         | subagent  | edit: deny, bash: deny | Architecture design, planning   |
| `docs-writer`     | subagent  | edit: allow, bash: deny| Write and update documentation  |

Invoke them with `@code-reviewer`, `@planner`, or `@docs-writer`.

## Design

The system is inspired by GitLab's AI configuration model:

- A **routing skill** (`.opencode/skills/coding-principles/SKILL.md`) tells the
  AI to load domain-specific files from `.ai/` based on the task at hand
- Each `.ai/*.md` file is focused on one domain (git, security, testing, etc.)
- Language-specific guidance lives in separate skills that activate when
  working in that language
- A plugin provides runtime tools (search, checklist generation) while
  static content stays in markdown files

## License

MIT

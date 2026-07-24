# Project AI Instructions

This directory contains modular AI agent instruction files for this project,
installed by `@dotai/opencode-coding-principles`.

## How it works

- Instruction files are referenced from `opencode.json` via the `instructions`
  array.
- The `coding-principles` skill (in `.opencode/skills/coding-principles/`) is
  the routing layer: it tells the AI which instruction files to load based on
  the current task.
- Files in this directory are project-specific guidance. They cover both
  universal coding principles and this project's conventions.

## Structure

```
.ai/
  README.md                # This file
  git.md                   # Git workflow, commits, branch naming
  code-review.md           # Code review methodology
  pull-requests.md         # PR/MR workflow guidelines
  security.md              # Security principles
  testing.md               # Testing principles
  documentation.md         # Documentation guidelines
  api-design.md            # API design conventions
  performance.md           # General performance principles
  react-performance.md     # React/Next.js performance optimization
  component-architecture.md # Component composition & React 19 patterns
  accessibility.md         # Accessibility & web interface guidelines
  feature-flags.md         # Feature flag lifecycle
  principles/
    README.md              # How domain principles work
    distilled/             # Auto-generated domain-specific principles
    baselines/             # Hand-curated supplements (optional)
```

## How instructions are loaded

1. **Root `opencode.json`** registers `.ai/**/*.md` in the `instructions` array
2. **The `coding-principles` skill** routes task types to the relevant files
3. **Language skills** (in `.opencode/skills/`) provide language-specific
   guidance (Ruby, TypeScript, Python, Go, etc.)

## Adding personal overrides

Create local instruction files that are gitignored:

```shell
echo "# My personal notes" > .ai/my-notes.md
```

The `.ai/*` glob pattern should be in `.gitignore` for new untracked files.
Committed files use `git add --force`.

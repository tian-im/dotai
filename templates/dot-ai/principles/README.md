# Domain Principles

This directory holds distilled development principles that are loaded
automatically by AI agents when working on relevant areas of the codebase.

## Structure

```
principles/
  README.md        # This file
  distilled/       # Auto-generated principle files (one per domain)
  baselines/       # Hand-curated supplements that survive regeneration
```

## How it works

Each principle file under `distilled/` is derived from authoritative sources
(project documentation, style guides, ADRs). The `baselines/` directory
holds hand-curated rules that supplement or override the distilled content.

When a principle's source of truth changes, the distilled file can be
regenerated — the baselines remain untouched.

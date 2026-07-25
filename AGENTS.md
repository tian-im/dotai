# @dotai/opencode-coding-principles

This project extracts **GitLab's AI configuration patterns** into a reusable,
project-agnostic plugin for [OpenCode](https://opencode.ai). It scaffolds
modular `.ai/` instruction files, routing skills, language skills, and custom
agents into any project.

---

## Project structure

```
dotai/
├── .github/
│   └── workflows/
│   └── ci.yml             # CI: build + test:coverage on push/PR (Node 22/24/26)
├── .githooks/
│   └── pre-commit             # Pre-commit hook — runs build + test before each commit
├── AGENTS.md                  # This file — entry point for AI agents
├── package.json               # npm package (@dotai/opencode-coding-principles)
├── yarn.lock                  # Yarn lockfile (deterministic installs)
├── tsconfig.json              # TypeScript config (ES2022, bundler resolution)
├── src/
│   ├── index.ts               # Plugin entry — registers principle-search + generate-checklist tools
│   ├── setup.ts               # CLI setup — scaffolds .ai/, skills, agents into target project
│   └── cli.ts                 # CLI entry point (setup, --help)
├── templates/
│   ├── dot-ai/                # Template .ai/ instruction files (scaffolded into projects)
│   │   ├── git.md
│   │   ├── code-review.md
│   │   ├── pull-requests.md
│   │   ├── receiving-review.md
│   │   ├── design.md
│   │   ├── debugging.md
│   │   ├── verification.md
│   │   ├── planning.md
│   │   ├── security.md
│   │   ├── testing.md
│   │   ├── documentation.md
│   │   ├── api-design.md
│   │   ├── performance.md
│   │   ├── react-performance.md    # React/Next.js performance optimization (Vercel)
│   │   ├── component-architecture.md # Component composition + React 19 patterns (Vercel)
│   │   ├── accessibility.md         # Accessibility & web interface guidelines (Vercel)
│   │   ├── feature-flags.md
│   │   ├── principles/        # Domain-specific distilled principles
│   │   │   ├── README.md
│   │   │   └── distilled/     # Auto-generated principle files
│   │   └── README.md          # .ai/ overview for consuming projects
│   ├── skills/
│   │   └── coding-principles/
│   │       └── SKILL.md       # Routing skill — tells AI which .ai/ files to load per task
│   └── agents/
│       ├── code-reviewer.md   # Read-only code review subagent
│       ├── planner.md         # Read-only architecture/planning subagent
│       └── docs-writer.md     # Documentation writing subagent
└── language/
    ├── typescript/SKILL.md    # TypeScript/JS language skill
    ├── ruby/SKILL.md          # Ruby/Rails language skill
    ├── python/SKILL.md        # Python language skill
    └── go/SKILL.md            # Go language skill
```

---

## Architecture overview

The system has four layers that work together:

### 1. `.ai/` instruction files (templates/dot-ai/)

Modular Markdown files, each focused on one domain. These are the **content**
that gets loaded into the AI's context. The `setup` command copies them into
the target project's `.ai/` directory.

### 2. Routing skill (templates/skills/coding-principles/SKILL.md)

A skill file that tells the AI *which* `.ai/` files to load based on the task.
When an agent starts planning, reviewing, or implementing, this skill routes it
to the relevant instruction files (e.g., security work → `.ai/security.md`).

### 3. Plugin tools (src/index.ts)

Two custom tools registered via `@opencode-ai/plugin`:
- **`principle-search`** — Searches `.ai/` files by keyword or file path
- **`generate-checklist`** — Creates a pre-submission checklist from `git diff`

### 4. Custom agents (templates/agents/)

Subagents with locked-down permissions for specialized tasks:
- `code-reviewer` — read-only code analysis
- `planner` — read-only architecture design
- `docs-writer` — can edit docs, no bash

---

## How to extract from GitLab AI configuration

This plugin's `.ai/` templates and routing patterns are derived from
**GitLab's own AI agent configuration** that powers GitLab Duo. When GitLab
updates their AI-related files (new principles, changed workflows, additional
domains), follow this process to extract and adapt them.

### Step 1: Identify GitLab's AI configuration sources

GitLab publishes AI agent configuration in several places:

| Source | What to look for |
|--------|-----------------|
| [GitLab AI docs](https://docs.gitlab.com/ee/user/ai/) | GitLab Duo agent setup, AI configuration files, `.gitlab/ai/` patterns |
| [GitLab AI configuration files](https://gitlab.com/gitlab-org/gitlab/-/tree/master/.gitlab/ai) | The `.gitlab/ai/` directory in the GitLab repo contains modular instruction files for their AI agent |
| [GitLab Duo Changelog](https://about.gitlab.com/blog/categories/gitlab-duo/) | Blog posts about new AI features and configuration changes |
| [GitLab Agent Platform docs](https://docs.gitlab.com/ee/user/ai/agent/) | Agent configuration schema and capabilities |

### Step 2: Fetch and diff

```bash
# Clone or fetch the latest GitLab source
git clone https://gitlab.com/gitlab-org/gitlab.git /tmp/gitlab-source

# Or if already cloned, pull latest
cd /tmp/gitlab-source && git pull origin master

# Compare with what we have
ls .gitlab/ai/   # GitLab's AI instruction files
```

### Step 3: Map GitLab conventions to generic principles

GitLab's AI files are tailored to GitLab's specific conventions. When
extracting, **generalize** them:

| GitLab-specific | Generic equivalent |
|----------------|-------------------|
| References to GitLab MR workflow | `pull-requests.md` |
| GitLab-specific commit trailers | `git.md` — explain the concept, not the product |
| GitLab workflow rules | `code-review.md` — extract methodology, not tooling |
| GitLab's security guidelines | `security.md` — use OWASP-aligned principles |
| References to GitLab's GraphQL API | `api-design.md` — keep REST + GraphQL generic |

**Rule of thumb**: If a principle references a specific product name (GitLab,
GitLab Duo, GitLab Runner), generalize it. If it references a universal
concept (merge requests, CI pipelines, code review), keep it but use neutral
language.

### Step 4: Update template files

Once you've identified new or changed principles:

1. **Edit the relevant file** in `templates/dot-ai/` (e.g., `templates/dot-ai/testing.md`)
2. **Update the routing skill** at `templates/skills/coding-principles/SKILL.md` if new files were added
3. **Update the plugin index** at `src/index.ts` if new principles should be searchable (add entries to `allPrinciples` array)
4. **Update the setup script** at `src/setup.ts` if new files need to be scaffolded (add to `AI_FILES` array)
5. **Update this AGENTS.md** if the overall extraction strategy changes

### Step 5: Verify consistency

- All `.ai/` files should be referenced in `src/setup.ts:AI_FILES`
- All `.ai/` files should have a corresponding entry in `src/index.ts:allPrinciples`
- The routing skill should list all available `.ai/` files
- Language skills should be updated if GitLab adds new language-specific guidance

### Step 6: Test the scaffold

```bash
# Create a temp directory
mkdir -p /tmp/test-scaffold && cd /tmp/test-scaffold

# Run setup
node /path/to/dotai/dist/cli.js setup

# Verify the scaffolded structure
ls .ai/
ls .opencode/skills/coding-principles/
ls .opencode/agents/

# Check opencode.json references
cat opencode.json
```

---

## How to extract from Superpowers

Some of this plugin's `.ai/` templates (debugging, verification, design,
planning, receiving-review, and TDD patterns in testing.md) are adapted from
**[obra/superpowers](https://github.com/obra/superpowers)**, an agentic skills
framework and development methodology. When Superpowers updates its skills,
follow this process to extract and adapt them.

### Step 1: Identify Superpowers skills to monitor

Superpowers' skills library is the primary source. Monitor these directories:

| Source | What to look for |
|--------|-----------------|
| [Superpowers skills/](https://github.com/obra/superpowers/tree/main/skills) | Skill directories — each contains a `SKILL.md` with a complete methodology |
| [Superpowers README](https://github.com/obra/superpowers) | Release notes and skill summaries |
| [Superpowers releases](https://github.com/obra/superpowers/releases) | Versioned releases with changelogs |

Key skills currently adapted into dotai:

| Superpowers skill | dotai file |
|------------------|------------|
| `systematic-debugging` | `debugging.md` |
| `verification-before-completion` | `verification.md` |
| `brainstorming` | `design.md` (lightweight adaptation) |
| `writing-plans` | `planning.md` (lightweight adaptation) |
| `receiving-code-review` | `receiving-review.md` |
| `test-driven-development` | Patterns in `testing.md` (TDD cycle, rationalization table, red flags) |
| `requesting-code-review` | Patterns in `code-review.md` (rationalization table, red flags) |

### Step 2: Fetch and diff

```bash
# Clone or fetch the latest Superpowers source
git clone https://github.com/obra/superpowers.git /tmp/superpowers-source

# Or if already cloned, pull latest
cd /tmp/superpowers-source && git pull origin main

# Compare with what we have
ls skills/   # Superpowers' skill directories
```

### Step 3: Map Superpowers conventions to generic principles

Superpowers skills are tailored to its own workflow philosophy and agent
harness. When extracting, **generalize** them:

| Superpowers-specific | Generic equivalent |
|----------------------|-------------------|
| References to "human partner" | "team", "reviewer", or "you" as appropriate |
| Subagent dispatch templates | General task decomposition principles |
| Harness-specific tool mappings | Tool-agnostic principles |
| Visual companion feature | Omit — too specific to Superpowers |
| Script-driven review packages | General code review methodology |
| Fix-loop with 5-round breaker | Omit — too specific; keep the core "3-fix rule" instead |

**Rule of thumb**: Extract the *methodology* and *principles*, not the
infrastructure. Superpowers' implementation details (scripts, hooks, review
packages, SDD ledgers) belong to its plugin — dotai extracts the thinking
patterns that make the methodology effective.

### Step 4: Update template files

Once you've identified new or changed skills:

1. **Create or edit the relevant file** in `templates/dot-ai/`
   - For new principles, create a new `.md` file
   - For enhanced patterns, update the existing `.md` file
2. **Update the routing skill** at `templates/skills/coding-principles/SKILL.md`
3. **Update the plugin index** at `src/index.ts` (add entries to `allPrinciples`)
4. **Update the setup script** at `src/setup.ts` (add to `AI_FILES` array)
5. **Update this AGENTS.md** if the extraction strategy changes

### Step 5: Verify consistency

- All `.ai/` files should be referenced in `src/setup.ts:AI_FILES`
- All `.ai/` files should have a corresponding entry in `src/index.ts:allPrinciples`
- The routing skill should list all available `.ai/` files

### Step 6: Test the scaffold

```bash
# Create a temp directory
mkdir -p /tmp/test-scaffold && cd /tmp/test-scaffold

# Run setup
node /path/to/dotai/dist/cli.js setup

# Verify the scaffolded structure
ls .ai/
grep -c "debugging\|verification\|design\|planning\|receiving-review" .ai/*.md

# Run tests
cd /path/to/dotai && yarn test
```

### Step 7: Adapt structural patterns

Beyond individual skills, Superpowers uses several structural patterns worth
adopting when they prove effective:

| Superpowers pattern | dotai equivalent |
|---------------------|------------------|
| **Iron Law** — non-negotiable rule at the top | Used in `testing.md`, `debugging.md`, `verification.md`, `design.md` |
| **Rationalization tables** — mapping excuses to reality | Used in `testing.md`, `debugging.md`, `verification.md`, `code-review.md` |
| **Red Flags lists** — "STOP and start over" indicators | Used in `testing.md`, `debugging.md`, `verification.md`, `code-review.md` |
| **Verification checklists** — concrete completion criteria | Used in `testing.md`, `debugging.md`, `design.md` |
| **Flowchart decision diagrams** — for non-obvious choices | Not yet adopted (consider for routing or when-to-use logic) |
| **HARD-GATE markers** — explicit non-negotiable gates | Used in `design.md`, implied in Iron Laws elsewhere |

When Superpowers adds or improves any of these structural patterns, evaluate
whether to adopt them in dotai's files.

---

## How to extract from Vercel agent skills

Several of this plugin's `.ai/` templates (react-performance, component-architecture,
accessibility) are adapted from **[vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)**,
Vercel's official collection of agent skills maintained by Vercel Engineering.

### Step 1: Identify Vercel skills to monitor

| Source | What to look for |
|--------|-----------------|
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Skill directories under `skills/` — each contains a `SKILL.md` with rules |
| [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | Standalone audit guidelines referenced by web-design-guidelines skill |

Key skills currently adapted into dotai:

| Vercel skill | dotai file |
|--------------|------------|
| `react-best-practices` | `react-performance.md` — 70 rules across 8 priority categories |
| `composition-patterns` | `component-architecture.md` — compound components, state lifting, React 19 |
| `web-design-guidelines` | `accessibility.md` — 100+ audit rules for accessible web UIs |

Other Vercel skills not yet adapted (evaluate when they add value):

| Vercel skill | Notes |
|--------------|-------|
| `react-view-transitions` | Niche — React View Transition API patterns |
| `writing-guidelines` | Vercel-specific voice rules; could inform documentation.md |
| `react-native-skills` | Niche — React Native/Expo patterns |

### Step 2: Fetch and diff

```bash
# Clone or fetch the latest Vercel agent skills
git clone https://github.com/vercel-labs/agent-skills.git /tmp/vercel-skills

# Or if already cloned, pull latest
cd /tmp/vercel-skills && git pull origin main

# Compare with what we have
ls skills/react-best-practices/rules/   # Individual rule files
```

### Step 3: Map Vercel conventions to generic principles

Vercel skills are tailored to Vercel's ecosystem. When extracting, **generalize** them:

| Vercel-specific | Generic equivalent |
|-----------------|-------------------|
| References to Next.js-specific APIs (`next/dynamic`, `next/link`) | Keep as concrete examples but note alternatives exist |
| Vercel deployment patterns | Omit or move to a platform-specific note |
| `@vercel/` package references | Replace with framework-agnostic alternatives |
| Vercel writing handbook voice rules | Omit — too specific to Vercel's brand voice |

**Rule of thumb**: Extract the *performance patterns* and *component design methodology*,
not the Vercel-specific tooling or infrastructure.

### Step 4: Update template files

1. **Create or edit the relevant file** in `templates/dot-ai/`
2. **Update the routing skill** at `templates/skills/coding-principles/SKILL.md`
3. **Update the plugin index** at `src/index.ts` (add entries to `allPrinciples`)
4. **Update the setup script** at `src/setup.ts` (add to `AI_FILES` array)
5. **Update this AGENTS.md** if the extraction strategy changes

### Step 5: Verify consistency

- All `.ai/` files should be referenced in `src/setup.ts:AI_FILES`
- All `.ai/` files should have a corresponding entry in `src/index.ts:allPrinciples`
- The routing skill should list all available `.ai/` files

---

## Recommended companion: frap129/opencode-rules

**[frap129/opencode-rules](https://github.com/frap129/opencode-rules)** is a
lightweight OpenCode plugin that dynamically injects markdown rule files into
AI agent system prompts. It complements this plugin by providing **conditional,
context-aware rule injection**.

### How they work together

| Layer | dotai (this plugin) | opencode-rules (companion) |
|-------|-------------------|---------------------------|
| **Rule delivery** | Static `.ai/` files loaded via `instructions` array + routing skill | Dynamic injection via plugin hooks at runtime |
| **Conditionality** | All rules in context; skill routes agent to relevant files | Rules filtered by file globs, keywords, tools, env |
| **Scope** | Project-level, scaffolded by `setup` CLI | Both global (`~/.config/`) and per-project (`.opencode/rules/`) |
| **Content** | Rich methodology files (TDD, debugging, verification) | Simple rule snippets (standards, conventions, style) |

### When to use opencode-rules alongside dotai

- **dotai** provides the rich methodology files (debugging.md, testing.md, etc.)
  that the agent should always be aware of.
- **opencode-rules** provides contextual snippets (e.g., "always use this naming
  convention for TypeScript files") that should only appear when editing
  matching files.

### Installation

```bash
# Install dotai (provides methodology)
npx opencode-coding-principles setup

# Also install opencode-rules for dynamic, project-specific rules
opencode plugin opencode-rules@latest --global
```

### Example: dotai + opencode-rules working together

```json
{
  "plugin": [
    "@dotai/opencode-coding-principles",
    "opencode-rules@latest"
  ],
  "instructions": [
    ".ai/**/*.md"
  ]
}
```

---

## Recommended companion: ui-ux-pro-max-skill

**[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)**
is a design intelligence skill for AI coding assistants. It provides **84 UI styles,
192 colour palettes, 74 font pairings, and 161 industry-specific reasoning rules**
for building professional UI/UX across any framework. It complements this plugin by
adding design system generation and UI/UX best practices alongside coding principles.

### How they work together

| Layer | dotai (this plugin) | ui-ux-pro-max-skill (companion) |
|-------|-------------------|--------------------------------|
| **Domain** | Coding methodology (TDD, debugging, review, security) | UI/UX design intelligence (styles, colours, typography, patterns) |
| **Delivery** | Static `.ai/` files + routing skill | Skill with searchable database (`scripts/search.py`) |
| **Scope** | Project-level, scaffolded by `setup` CLI | Per-project (`.opencode/skills/ui-ux-pro-max/`) via `uipro` CLI |
| **Stack coverage** | Language skills (Ruby, TS, Python, Go) | 22 tech stacks (React, Vue, Svelte, SwiftUI, Flutter, etc.) |

### When to use ui-ux-pro-max-skill alongside dotai

- **dotai** provides the coding methodology and review principles (debugging.md,
  testing.md, security.md, etc.).
- **ui-ux-pro-max** provides design system generation — colours, typography, UI
  styles, and stack-specific guidelines — for when you're building anything
  with a user interface.

### Installation

```bash
# Install dotai (provides coding methodology)
npx opencode-coding-principles setup

# Also install ui-ux-pro-max for UI/UX design intelligence
npx ui-ux-pro-max-cli init --ai opencode
```

Or in a single step with the `--with-ui-ux` flag (requires `ui-ux-pro-max-cli`
to be installed):

```bash
npx opencode-coding-principles setup --with-ui-ux
```

### Example: dotai + ui-ux-pro-max-skill working together

After both are installed, your `.opencode/skills/` will contain both skills:

```
.opencode/skills/
├── coding-principles/    # Routing skill for coding methodology
│   └── SKILL.md
└── ui-ux-pro-max/        # UI/UX design intelligence skill
    ├── SKILL.md
    ├── data/             # Product types, styles, palettes, typography
    └── scripts/          # BM25 search engine + design system generator
```

The agent automatically routes to the right skill based on your task:
- Planning a feature? → `coding-principles` routes to `.ai/planning.md`
- Building a landing page? → `ui-ux-pro-max` generates a complete design system

---

## Source selection guide

When deciding whether to extract from GitLab AI configuration vs. Superpowers
vs. Vercel agent skills for a new principle:

| Question | Source |
|----------|--------|
| Does it cover a *domain standard* (security, API design, testing)? | **GitLab** — GitLab's config is domain-specific principle content |
| Does it cover a *development methodology* (debugging, planning, TDD)? | **Superpowers** — Superpowers is a workflow/methodology system |
| Does it cover a *review process*? | **Both** — GitLab for PR workflow principles, Superpowers for review reception and TDD review methodology |
| Is it a *structural pattern* (Iron Laws, rationalization tables)? | **Superpowers** — these are Superpowers' innovations |
| Does it cover *React/component performance* (waterfalls, bundle size, composition)? | **Vercel** — Vercel Engineering maintains comprehensive React/Next.js performance rules |
| Does it cover *accessibility / web UI audit* (ARIA, focus, forms, dark mode)? | **Vercel** — Vercel's web-interface-guidelines provide 100+ audit rules |
| Does it cover *design system generation / UI/UX intelligence* (styles, colours, typography, product-specific reasoning)? | **nextlevelbuilder/ui-ux-pro-max-skill** — UI/UX design skill with searchable database and BM25 design system generator |
| Does it cover *dynamic, conditional rule injection* (context-aware snippets)? | **frap129/opencode-rules** — a separate plugin for dynamic rule injection |
| Does it cover *Ruby/Rails language conventions* (idioms, OOP, performance)? | **superpowers-ruby** (lucianghinda) — Ruby 3.x+ idioms, Sandi Metz rules, error handling |
| Does it cover *Rails framework conventions* (models, controllers, migrations, testing)? | **superpowers-rails** (fryga-io) — convention skills for every Rails layer |
| Does it cover *Rails security auditing* (Brakeman, code smells)? | **thoughtbot/rails-audit-thoughtbot** — comprehensive Rails audit methodology |
| Does it cover *Rails consulting workflows* (standup, hard-news, socratic review)? | **thoughtbot/rails-consultant** — client communication and development process skills |

---

## How to extract from Ruby/Rails community skills

The `language/ruby/SKILL.md` file draws from several community skill repositories.
When these sources update, follow this process to extract and adapt changes.

### Sources to monitor

| Source | What it contributes |
|--------|-------------------|
| [lucianghinda/superpowers-ruby](https://github.com/lucianghinda/superpowers-ruby) | Ruby 3.x+ idioms, error handling (Weirich convention, result objects, exception hierarchies), performance idioms, method ordering (stepdown layout), modern Ruby features (pattern matching, Data.define, endless methods) |
| [fryga-io/superpowers-rails](https://github.com/fryga-io/superpowers-rails) | Rails convention skills — models (clean interfaces, state records over booleans), controllers (Pundit authorization, CRUD for state transitions), migrations (safe operations, strong types), testing (spec types, system spec discipline) |
| [obra/superpowers](https://github.com/obra/superpowers) | Sandi Metz's 4 rules (classes ≤ 100 lines, methods ≤ 5 lines, ≤ 4 parameters, controllers instantiate 1 object) |
| [thoughtbot/rails-audit-thoughtbot](https://github.com/thoughtbot/rails-audit-thoughtbot) | Rails audit patterns — Brakeman security scanning, PORO patterns, code smell detection, testing coverage methodology |
| [thoughtbot/rails-consultant](https://github.com/thoughtbot/rails-consultant) | Consulting-oriented skills — `/slice` (full-stack feature slicing), `/socratic-review`, outside-in TDD for Rails |

### Step 1: Fetch and diff

```bash
# Clone superpowers-ruby for Ruby language updates
git clone https://github.com/lucianghinda/superpowers-ruby.git /tmp/superpowers-ruby

# Clone superpowers-rails for Rails convention updates
git clone https://github.com/fryga-io/superpowers-rails.git /tmp/superpowers-rails

# Compare relevant skills
cat /tmp/superpowers-ruby/skills/ruby/SKILL.md
cat /tmp/superpowers-ruby/skills/sandi-metz-rules/SKILL.md
cat /tmp/superpowers-rails/skills/rails-model-conventions/SKILL.md
cat /tmp/superpowers-rails/skills/rails-controller-conventions/SKILL.md
cat /tmp/superpowers-rails/skills/rails-testing-conventions/SKILL.md
cat /tmp/superpowers-rails/skills/rails-migration-conventions/SKILL.md
```

### Step 2: Map conventions to dotai's format

| Source-specific | dotai equivalent |
|----------------|------------------|
| `skills/ruby/` (superpowers-ruby) | `language/ruby/SKILL.md` — Ruby Core Language section |
| `skills/sandi-metz-rules/` (superpowers) | `language/ruby/SKILL.md` — OOP Design section |
| `skills/rails-*-conventions/` (superpowers-rails) | `language/ruby/SKILL.md` — Rails sections (Models, Controllers, Migrations, Testing) |
| `references/` (rails-audit-thoughtbot) | `language/ruby/SKILL.md` — Rails Security (Brakeman) section |
| `skills/ruby-commit-message/` (superpowers-ruby) | `.ai/git.md` — could supplement commit message conventions |
| `skills/brakeman/` (superpowers-ruby) | `language/ruby/SKILL.md` — Rails Security (Brakeman) section |

### Step 3: Update the Ruby language skill

The `language/ruby/SKILL.md` file is structured into these sections, each sourced from different repositories:

1. **Ruby Core Language** — Style, modern 3.x+ features, error handling, performance, method ordering → sourced from superpowers-ruby
2. **OOP Design (Sandi Metz Rules)** — The 4 rules, prioritization, static analysis tools → sourced from superpowers
3. **Rails — Models** — Clean interfaces, state records, concerns, guidelines → sourced from superpowers-rails
4. **Rails — Controllers** — Thin controllers, Pundit authorization, state record routing → sourced from superpowers-rails
5. **Rails — Migrations** — Safe operations, indexing, strong types, dangerous operations → sourced from superpowers-rails
6. **Rails — Testing (RSpec)** — Spec types, factory rules, system spec discipline → sourced from superpowers-rails
7. **Rails — Security (Brakeman)** — Scanning commands, CI/CD integration, best practices → sourced from superpowers-ruby + rails-audit-thoughtbot
8. **Background Jobs** — Idempotency, argument hygiene, queue management → preserved from original
9. **Quick Reference** — Do/Don't table for all sections

### Step 4: Update routing skill

After updating `language/ruby/SKILL.md`, update the `templates/skills/coding-principles/SKILL.md` description to reflect the enriched coverage:

```
- **Ruby / Rails**: Use skill `ruby` for Ruby 3.x+ idioms, Rails conventions (models, controllers, migrations, testing), OOP design (Sandi Metz rules), and security scanning (Brakeman)
```

### Step 5: Verify

```bash
# Verify the skill is valid
grep -c "^###\|^##\|^# " language/ruby/SKILL.md

# Verify it still scaffolds correctly
# The setup.ts copies language/<lang>/ → .opencode/skills/<lang>/
# No changes needed to setup.ts for language skill updates
```

---

These OpenCode docs sections are relevant to this project:

| Topic | Documentation |
|-------|---------------|
| **Rules (AGENTS.md)** | [opencode.ai/docs/rules](https://opencode.ai/docs/rules) — how AGENTS.md, CLAUDE.md, and instructions work |
| **Config** | [opencode.ai/docs/config](https://opencode.ai/docs/config) — `instructions` array, `plugin`, `agent`, `permission` |
| **Instructions field** | [opencode.ai/docs/config#instructions](https://opencode.ai/docs/config#instructions) — glob patterns for `.ai/**/*.md` |
| **Agents** | [opencode.ai/docs/agents](https://opencode.ai/docs/agents) — custom agent definitions |
| **Agent Skills** | [opencode.ai/docs/skills](https://opencode.ai/docs/skills) — skill routing system |
| **Custom Tools** | [opencode.ai/docs/custom-tools](https://opencode.ai/docs/custom-tools) — plugin tool registration |
| **Plugins** | [opencode.ai/docs/plugins](https://opencode.ai/docs/plugins) — plugin system reference |
| **Permissions** | [opencode.ai/docs/permissions](https://opencode.ai/docs/permissions) — tool permission model |
| **GitLab integration** | [opencode.ai/docs/gitlab](https://opencode.ai/docs/gitlab) — how OpenCode integrates with GitLab |

---

## Dependency management

Dependency versions are maintained in `package.json` and locked by `yarn.lock`.
Do not assume versions — always verify against the current state of the project.

### Discover current dependencies

```bash
# View all runtime + dev dependencies with their semver ranges
node -e "const p = require('./package.json'); console.log('Runtime:', JSON.stringify(p.dependencies, null, 2)); console.log('Dev:', JSON.stringify(p.devDependencies, null, 2));"

# Check what is actually installed (resolved versions)
yarn list --depth=0 --pattern "@opencode-ai"

# Check if a specific package is outdated
npm view <package-name> version

# Check all outdated packages at once
yarn outdated
```

### Update dependencies

```bash
# Update within semver range (respects package.json ranges)
yarn upgrade

# Update to latest (may include breaking changes)
# First check what the latest is:
npm view <package-name> version
# Then edit package.json to update the range, then:
yarn install

# Verify everything still works
yarn build
yarn test:coverage
```

---

## Testing

Tests use **vitest** with V8 coverage. The project enforces **100% line coverage**.

| Script | Command | Purpose |
|--------|---------|---------|
| `test` | `vitest run` | Run all tests once |
| `test:watch` | `vitest` | Run tests in watch mode |
| `test:coverage` | `vitest run --coverage` | Run tests with coverage report |

### Running tests

```bash
yarn test            # run once
yarn test:coverage   # run with coverage report
yarn test:watch      # watch mode
```

### Test structure

Test files live alongside source files with a `.test.ts` suffix:

| Test file | Covers | Approach |
|-----------|--------|----------|
| `src/index.test.ts` | `principle-search` and `generate-checklist` tools | Pure logic tests + mocked `node:child_process` for git |
| `src/setup.test.ts` | `scaffold` function | Real temp directories, verifies file output and config merging |
| `src/setup.cli.test.ts` | `main()` CLI entry point | Mocked `node:fs` and `process.argv` to test argument parsing |
| `src/cli.test.ts` | CLI command dispatch | Mocked `process.argv` and `process.exit` |

### Coverage targets

- **Lines: 100%** is required (enforced in `vitest.config.ts`)
- Some branches in `setup.ts` (`existsSync` checks on template paths) are always-true in a real package install
  and are excluded from line-coverage requirement — these are noted in the config.

### Adding tests

When adding new features:

1. Place `.test.ts` files next to the implementation in `src/`
2. Use `vi.mock()` for external dependencies (file system, child_process)
3. Use real temp directories for file-system integration tests
4. Run `yarn test:coverage` to verify 100% line coverage

### Pre-commit hook

The project uses a Git pre-commit hook (`.githooks/pre-commit`) that runs
`yarn build` and `yarn test` before every commit. Install it with:

```bash
git config core.hooksPath .githooks
```

If the hook blocks a commit because of test failures, fix the failures first.
Do not skip the hook — use `--no-verify` only in emergencies.

### Build

```bash
yarn build    # tsc — compiles src/ → dist/
yarn dev      # tsc --watch — incremental compilation
```

---

## Key design decisions

1. **Modular over monolithic**: Each domain gets its own `.ai/*.md` file rather
   than one giant instructions document. The routing skill loads only what's
   needed per task.

2. **Generic over GitLab-specific**: Principles are extracted from GitLab's
   config but generalized so they work for any project. GitLab-specific
   product names are replaced with neutral terminology.

3. **Static content + runtime search**: The `.ai/` files are static Markdown
   loaded into context; the plugin adds dynamic search and checklist generation
   on top.

4. **Skills as routing layer**: Skills are the recommended way in OpenCode to
   conditionally load instructions based on task type, rather than dumping
   everything into AGENTS.md.

---

## When an agent starts working on this project

1. **Read this AGENTS.md first** to understand the architecture
2. **Check `package.json`** for current dependency versions — do not assume
3. **Run `yarn build`** to verify the project compiles
4. **Run `yarn test`** to ensure all tests pass
5. **Review `templates/dot-ai/`** to understand the current instruction set
6. **Review `src/index.ts`** and `src/setup.ts`** for the plugin logic and
   scaffold configuration
7. If extracting from GitLab, follow the "How to extract from GitLab AI
   configuration" workflow above

---

## After making changes

After any change to the project (code, templates, config, dependencies), the
agent MUST check whether **this file (AGENTS.md)** needs updating:

### Checklist

- [ ] **New files added?** Add them to the Project Structure diagram at the top
- [ ] **New dependencies added?** Run `node -e "const p = require('./package.json'); console.log(JSON.stringify(p.dependencies, null, 2))"` to verify the current state
- [ ] **Architecture changed?** Update the Architecture overview section
- [ ] **Extraction workflow changed?** Update the "How to extract from GitLab AI
      configuration" and/or "How to extract from Superpowers" sections
- [ ] **New commands needed?** Update the allowed bash permissions in
      `opencode.json`
- [ ] **Test setup changed?** Update the Testing section
- [ ] **OpenCode docs links changed?** Update the OpenCode documentation
      references table

### Before committing

1. Re-read the updated AGENTS.md to verify it still accurately describes the
   project
2. If you made changes that affect how future agents should work, document
   those changes here first
3. Commit AGENTS.md alongside any other changes it describes

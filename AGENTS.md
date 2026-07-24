# @dotai/opencode-coding-principles

This project extracts **GitLab's AI configuration patterns** into a reusable,
project-agnostic plugin for [OpenCode](https://opencode.ai). It scaffolds
modular `.ai/` instruction files, routing skills, language skills, and custom
agents into any project.

---

## Project structure

```
dotai/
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
│   │   ├── security.md
│   │   ├── testing.md
│   │   ├── documentation.md
│   │   ├── api-design.md
│   │   ├── performance.md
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

## OpenCode documentation references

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

### Current dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@opencode-ai/plugin` | ^1.18.4 | Plugin SDK for registering custom tools |
| `typescript` | ^7.0.2 | TypeScript compiler (dev) |
| `@types/node` | ^26.1.1 | Node.js type definitions (dev) |
| `vitest` | ^4.1.10 | Test runner (dev) |
| `@vitest/coverage-v8` | ^4.1.10 | Coverage provider (dev) |

### Keeping dependencies up to date

```bash
# Check for outdated packages
npm view @opencode-ai/plugin version   # check latest of a specific package
npm view typescript version            # etc.

# Update within semver range
yarn upgrade

# Update to latest (may include breaking changes)
# Edit package.json version ranges, then:
yarn install

# Verify the project still compiles
yarn build
```

### Build

```bash
yarn build    # tsc — compiles src/ → dist/
yarn dev      # tsc --watch — incremental compilation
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
2. **Check `package.json`** for current dependency versions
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
- [ ] **New dependencies added?** Update the Dependency management table
- [ ] **Architecture changed?** Update the Architecture overview section
- [ ] **Extraction workflow changed?** Update the "How to extract from GitLab AI
      configuration" section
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

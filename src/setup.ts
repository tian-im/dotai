#!/usr/bin/env node

/**
 * @dotai/opencode-coding-principles — setup CLI.
 *
 * Scaffolds AI coding principles into a project:
 *   - .ai/                — modular instruction files
 *   - .opencode/skills/   — routing skill + language skills
 *   - .opencode/agents/   — custom agents
 *   - opencode.json       — plugin registration + config
 */

import {
  readFileSync,
  existsSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const PKG_ROOT = join(dirname(__filename), "..");
const TEMPLATES_DIR = join(PKG_ROOT, "templates");
const DOT_AI_TEMPLATES = join(TEMPLATES_DIR, "dot-ai");
const SKILL_TEMPLATES = join(TEMPLATES_DIR, "skills");
const AGENT_TEMPLATES = join(TEMPLATES_DIR, "agents");
const LANGUAGE_DIR = join(PKG_ROOT, "language");

// ── Files that go in .ai/ — used for logging ─────────────────────────
const AI_FILES = [
  "README.md",
  "git.md",
  "code-review.md",
  "pull-requests.md",
  "receiving-review.md",
  "design.md",
  "debugging.md",
  "verification.md",
  "planning.md",
  "security.md",
  "testing.md",
  "documentation.md",
  "api-design.md",
  "performance.md",
  "react-performance.md",
  "component-architecture.md",
  "accessibility.md",
  "feature-flags.md",
  "principles/README.md",
];

const AGENT_FILES = ["code-reviewer.md", "planner.md", "docs-writer.md"];

// ── Helpers ──────────────────────────────────────────────────────────

function copyDir(src: string, dest: string) {
  if (!existsSync(src)) return;
  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(destPath, { recursive: true });
      copyDir(srcPath, destPath);
    } else {
      mkdirSync(dirname(destPath), { recursive: true });
      copyFileSync(srcPath, destPath);
    }
  }
}

function readIfExists(filePath: string): string | null {
  try {
    return readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

function detectLanguages(projectDir: string): string[] {
  const detected: string[] = [];
  let files: string[];
  try {
    files = readdirSync(projectDir);
  } catch {
    return [];
  }

  if (files.some((f) => f === "Gemfile" || f.endsWith(".gemspec"))) {
    detected.push("ruby");
  }
  if (
    files.some(
      (f) =>
        f === "package.json" ||
        f === "tsconfig.json" ||
        f === "yarn.lock" ||
        f === "pnpm-lock.yaml"
    )
  ) {
    detected.push("typescript");
  }
  if (files.some((f) => f === "go.mod")) {
    detected.push("go");
  }
  if (
    files.some(
      (f) =>
        f === "setup.py" ||
        f === "setup.cfg" ||
        f === "pyproject.toml" ||
        f === "requirements.txt" ||
        f === "Pipfile"
    )
  ) {
    detected.push("python");
  }
  return detected;
}

// ── Scaffold function (exported for testing / programmatic use) ──────

export interface SetupOptions {
  projectDir: string;
  languages?: string[];
  quiet?: boolean;
  withUiUx?: boolean;
}

export async function scaffold(options: SetupOptions): Promise<void> {
  const { projectDir, quiet } = options;
  const log = quiet ? () => {} : (msg: string) => console.log(msg);

  const languages =
    options.languages && options.languages.length > 0
      ? options.languages
      : detectLanguages(projectDir);

  log(`📦 Setting up @dotai/opencode-coding-principles in ${projectDir}`);

  // ── 1. Scaffold .ai/ ─────────────────────────────────────────────
  log("  📝 Creating .ai/ instruction files...");
  copyDir(DOT_AI_TEMPLATES, join(projectDir, ".ai"));
  for (const f of AI_FILES) {
    log(`    → .ai/${f}`);
  }

  // ── 2. Scaffold .opencode/skills/ ─────────────────────────────────
  log("  🎯 Creating coding-principles skill...");
  copyDir(SKILL_TEMPLATES, join(projectDir, ".opencode", "skills"));
  log("    → .opencode/skills/coding-principles/SKILL.md");

  // ── 3. Install language skills ────────────────────────────────────
  for (const lang of languages) {
    const langSrc = join(LANGUAGE_DIR, lang);
    if (!existsSync(langSrc)) {
      log(`  ⚠  Language skill '${lang}' not found; skipping.`);
      continue;
    }
    const langDest = join(projectDir, ".opencode", "skills", lang);
    if (existsSync(join(langDest, "SKILL.md"))) {
      log(`  ✓ Language skill '${lang}' already installed`);
    } else {
      mkdirSync(langDest, { recursive: true });
      for (const f of readdirSync(langSrc)) {
        copyFileSync(join(langSrc, f), join(langDest, f));
      }
      log(`    → .opencode/skills/${lang}/SKILL.md`);
    }
  }

  if (languages.length === 0) {
    log("  ℹ  No language detected. Install manually with --lang <name>");
  } else {
    log(`  🗣  Language skills: ${languages.join(", ")}`);
  }

  // ── 4. Install ui-ux-pro-max skill (optional) ────────────────────
  if (options.withUiUx) {
    log("  🎨 Installing ui-ux-pro-max design skill...");
    try {
      const { execSync } = await import("node:child_process");
      execSync("npx ui-ux-pro-max-cli init --ai opencode", {
        cwd: projectDir,
        stdio: quiet ? "ignore" : "inherit",
        timeout: 120_000,
      });
      log("    → ui-ux-pro-max skill installed in .opencode/skills/ui-ux-pro-max/");
    } catch {
      log(
        "  ⚠  Could not install ui-ux-pro-max. Is `ui-ux-pro-max-cli` installed?\n" +
          "       Install it manually: `npx ui-ux-pro-max-cli init --ai opencode`"
      );
    }
  }

  // ── 5. Create custom agents ───────────────────────────────────────
  log("  🤖 Creating custom agents...");
  mkdirSync(join(projectDir, ".opencode", "agents"), { recursive: true });
  for (const agentFile of AGENT_FILES) {
    const src = join(AGENT_TEMPLATES, agentFile);
    const dest = join(projectDir, ".opencode", "agents", agentFile);
    if (existsSync(src)) {
      copyFileSync(src, dest);
      log(`    → .opencode/agents/${agentFile}`);
    }
  }

  // ── 6. Update opencode.json ──────────────────────────────────────
  log("  ⚙  Updating opencode.json...");
  const configPath = join(projectDir, "opencode.json");
  const existing = readIfExists(configPath);
  let config: Record<string, unknown>;

  if (existing) {
    try {
      config = JSON.parse(existing);
    } catch {
      config = {};
    }
  } else {
    config = {};
  }

  config.$schema ??= "https://opencode.ai/config.json";

  // Add plugin
  const plugins = (config.plugin as string[]) ?? [];
  if (!plugins.includes("@dotai/opencode-coding-principles")) {
    plugins.unshift("@dotai/opencode-coding-principles");
  }
  config.plugin = plugins;

  // Add instructions
  const instructions = (config.instructions as string[]) ?? [];
  if (!instructions.includes(".ai/**/*.md")) {
    instructions.push(".ai/**/*.md");
  }
  config.instructions = instructions;

  // Set safe defaults only if not already configured
  config.default_agent ??= "plan";

  config.permission ??= {
    read: "allow",
    glob: "allow",
    grep: "allow",
    edit: "ask",
    bash: {
      "*": "ask",
      "git diff*": "allow",
      "git log*": "allow",
      "git status*": "allow",
      "grep *": "allow",
    },
  };

  // Add custom agents
  const agents = (config.agent as Record<string, unknown>) ?? {};
  if (!agents["code-reviewer"]) {
    agents["code-reviewer"] = {
      mode: "subagent",
      permission: { edit: "deny", bash: "deny" },
    };
  }
  if (!agents["planner"]) {
    agents["planner"] = {
      mode: "subagent",
      permission: { edit: "deny", bash: "deny" },
    };
  }
  config.agent = agents;

  writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", "utf-8");
  log("    → opencode.json updated");

  // ── Summary ───────────────────────────────────────────────────────
  log("");
  log("✅ Setup complete!");
  log("");
  log("   What was installed:");
  log("   - .ai/             — modular instruction files");
  log("   - .opencode/skills/ — coding principles + language skills");
  if (options.withUiUx) {
    log("   - .opencode/skills/ — ui-ux-pro-max design skill");
  }
  log("   - .opencode/agents/ — custom agents");
  log("   - opencode.json    — plugin + instructions + permissions");
  log("");
  log("   Next steps:");
  log("   1. Review the generated files and customize to your project");
  log("   2. Run \`opencode\` — the agent will load relevant principles");
  log("");
}

// ── CLI entry (when run directly) ────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const projectDir = process.cwd();
  const explicitLanguages: string[] = [];
  let quiet = false;
  let withUiUx = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--lang" && args[i + 1]) {
      explicitLanguages.push(args[i + 1]);
      i++;
    }
    if (args[i] === "--quiet" || args[i] === "-q") {
      quiet = true;
    }
    if (args[i] === "--with-ui-ux") {
      withUiUx = true;
    }
    if (args[i] === "--help" || args[i] === "-h") {
      console.log(`
@dotai/opencode-coding-principles — setup

Scaffolds AI coding principles into your project.

Usage:
  npx opencode-coding-principles setup [options]

Options:
  --lang <lang>  Explicitly install a language skill (ruby, typescript,
                 python, go). Can be specified multiple times.
                 Auto-detected from project files if omitted.
  --with-ui-ux   Also install the ui-ux-pro-max design intelligence skill
                 (requires npx access to ui-ux-pro-max-cli).
  --quiet, -q    Suppress informational output
  --help, -h     Show this help

Examples:
  npx opencode-coding-principles setup
  npx opencode-coding-principles setup --lang ruby --lang typescript
  npx opencode-coding-principles setup --with-ui-ux
`);
      process.exit(0);
    }
  }

  await scaffold({
    projectDir,
    languages: explicitLanguages.length > 0 ? explicitLanguages : undefined,
    quiet,
    withUiUx,
  });
}

main().catch((err) => {
  console.error("Setup failed:", err.message);
  process.exit(1);
});

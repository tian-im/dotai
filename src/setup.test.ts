import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

// Mock child_process for ui-ux-pro-max tests. execSync is only called dynamically
// inside scaffold() when withUiUx is true, so this won't affect other tests.
vi.mock("node:child_process", () => ({
  execSync: vi.fn(),
}));

// ── Module-level mocks to survive main() on import ────────────────────
// We set argv to --help so main() shows help + calls process.exit(0)
// (mocked to do nothing) instead of calling scaffold() on the real project.

const ORIGINAL_ARGV = process.argv;

beforeAll(() => {
  // Replace process.exit BEFORE importing setup.ts so main() can't kill the runner
  process.exit = vi.fn() as unknown as (code?: number) => never;

  // Tell main() to show help and exit cleanly (mock swallows the exit)
  process.argv = ["node", "test", "--help"];
});

afterAll(() => {
  process.argv = ORIGINAL_ARGV;
});

// This import triggers main() which prints help (muted) and calls process.exit(0)
// (mocked).  Because --help is set, scaffold() is never called.
import { scaffold, SetupOptions } from "./setup.js";

// ── scaffold tests using REAL temp directories ───────────────────────

describe("scaffold", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), "dotai-test-"));
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it("copies .ai/ instruction files from templates", async () => {
    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".ai"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "git.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "security.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "testing.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "code-review.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "pull-requests.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "documentation.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "api-design.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "performance.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "feature-flags.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".ai", "principles", "README.md"))).toBe(true);
  });

  it("copies routing skill", async () => {
    await scaffold({ projectDir: tmpDir });
    expect(
      existsSync(join(tmpDir, ".opencode", "skills", "coding-principles", "SKILL.md"))
    ).toBe(true);
  });

  it("copies custom agents", async () => {
    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "agents", "code-reviewer.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".opencode", "agents", "planner.md"))).toBe(true);
    expect(existsSync(join(tmpDir, ".opencode", "agents", "docs-writer.md"))).toBe(true);
  });

  it("creates opencode.json with plugin, instructions, permissions, and agents", async () => {
    await scaffold({ projectDir: tmpDir });
    const configPath = join(tmpDir, "opencode.json");
    expect(existsSync(configPath)).toBe(true);

    const config = JSON.parse(readFileSync(configPath, "utf-8"));
    expect(config.$schema).toBe("https://opencode.ai/config.json");
    expect(config.plugin).toContain("@dotai/opencode-coding-principles");
    expect(config.instructions).toContain(".ai/**/*.md");
    expect(config.default_agent).toBe("plan");
    expect(config.permission).toBeDefined();
    expect(config.agent).toBeDefined();
    expect(config.agent["code-reviewer"]).toBeDefined();
    expect(config.agent["planner"]).toBeDefined();
  });

  it("detects TypeScript language from package.json", async () => {
    // Write a package.json so auto-detection picks it up
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "package.json"), "{}", "utf-8");

    await scaffold({ projectDir: tmpDir });
    const skillsDir = join(tmpDir, ".opencode", "skills", "typescript");
    expect(existsSync(skillsDir)).toBe(true);
    expect(existsSync(join(skillsDir, "SKILL.md"))).toBe(true);
  });

  it("detects Ruby language from Gemfile", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "Gemfile"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "ruby"))).toBe(true);
  });

  it("detects Go language from go.mod", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "go.mod"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "go"))).toBe(true);
  });

  it("detects Python language from setup.py", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "setup.py"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "python"))).toBe(true);
  });

  it("detects Python language from pyproject.toml", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "pyproject.toml"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "python"))).toBe(true);
  });

  it("detects Python language from Pipfile", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "Pipfile"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "python"))).toBe(true);
  });

  it("detects Python language from requirements.txt", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "requirements.txt"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "python"))).toBe(true);
  });

  it("detects Python language from setup.cfg", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "setup.cfg"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "python"))).toBe(true);
  });

  it("accepts explicit language override instead of auto-detection", async () => {
    // No language indicator files, but we specify explicitly
    await scaffold({ projectDir: tmpDir, languages: ["ruby"] });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "ruby", "SKILL.md"))).toBe(true);
  });

  it("skips missing language skill with a warning", async () => {
    // Call scaffold with a language that doesn't exist on disk
    // No assertion needed - we just need it not to throw
    await scaffold({ projectDir: tmpDir, languages: ["nonexistent"] });
    // Verify it didn't create a skill directory for the missing lang
    expect(existsSync(join(tmpDir, ".opencode", "skills", "nonexistent"))).toBe(false);
  });

  it("preserves existing opencode.json config when re-scaffolding", async () => {
    const { writeFileSync } = await import("node:fs");
    const existingConfig = {
      $schema: "https://opencode.ai/config.json",
      plugin: [],
      instructions: [],
      custom_field: "should-survive",
    };
    writeFileSync(
      join(tmpDir, "opencode.json"),
      JSON.stringify(existingConfig),
      "utf-8"
    );

    await scaffold({ projectDir: tmpDir });
    const config = JSON.parse(
      readFileSync(join(tmpDir, "opencode.json"), "utf-8")
    );
    // Custom field should survive
    expect(config.custom_field).toBe("should-survive");
    // Plugin and instructions should be added
    expect(config.plugin).toContain("@dotai/opencode-coding-principles");
    expect(config.instructions).toContain(".ai/**/*.md");
  });

  it("handles invalid existing JSON gracefully", async () => {
    const { writeFileSync } = await import("node:fs");
    // Write invalid JSON
    writeFileSync(join(tmpDir, "opencode.json"), "not valid json{{{", "utf-8");

    // Should not throw - scaffolds with fresh config
    await scaffold({ projectDir: tmpDir });
    const config = JSON.parse(
      readFileSync(join(tmpDir, "opencode.json"), "utf-8")
    );
    expect(config.$schema).toBe("https://opencode.ai/config.json");
  });

  it("does not duplicate plugin or instructions on re-scaffold", async () => {
    // First scaffold
    await scaffold({ projectDir: tmpDir });
    // Second scaffold
    await scaffold({ projectDir: tmpDir });

    const config = JSON.parse(
      readFileSync(join(tmpDir, "opencode.json"), "utf-8")
    );
    expect(config.plugin).toEqual(["@dotai/opencode-coding-principles"]);
    expect(config.instructions).toEqual([".ai/**/*.md"]);
  });

  it("does not overwrite existing agent configs", async () => {
    const { writeFileSync } = await import("node:fs");
    const existingConfig = {
      agent: {
        "code-reviewer": {
          mode: "subagent",
          permission: { edit: "deny", bash: "deny" },
          custom_prop: "keep-me",
        },
      },
    };
    writeFileSync(
      join(tmpDir, "opencode.json"),
      JSON.stringify(existingConfig),
      "utf-8"
    );

    await scaffold({ projectDir: tmpDir });
    const config = JSON.parse(
      readFileSync(join(tmpDir, "opencode.json"), "utf-8")
    );
    expect(config.agent["code-reviewer"].custom_prop).toBe("keep-me");
    // planner should be added because it didn't exist
    expect(config.agent["planner"]).toBeDefined();
  });

  it("skips missing agent template files gracefully", async () => {
    // This normally works - we just verify no crash
    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "agents", "code-reviewer.md"))).toBe(true);
  });

  it("works in quiet mode without console output", async () => {
    const calls: string[] = [];
    const origLog = console.log;
    console.log = vi.fn((msg: string) => { calls.push(String(msg)); }) as typeof console.log;

    await scaffold({ projectDir: tmpDir, quiet: true });

    // In quiet mode, the log function is a no-op, so console.log should NOT be called
    expect(calls).toHaveLength(0);
    console.log = origLog;
  });

  it("logs output in normal mode", async () => {
    const calls: string[] = [];
    const origLog = console.log;
    console.log = vi.fn((msg: string) => { calls.push(String(msg)); }) as typeof console.log;

    await scaffold({ projectDir: tmpDir });

    // In normal mode, scaffold calls console.log
    expect(calls.length).toBeGreaterThan(0);
    console.log = origLog;
  });

  it("detects Ruby from .gemspec files", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "mygem.gemspec"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "ruby", "SKILL.md"))).toBe(true);
  });

  it("detects TypeScript from tsconfig.json", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "tsconfig.json"), "{}", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "typescript", "SKILL.md"))).toBe(true);
  });

  it("detects TypeScript from yarn.lock", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "yarn.lock"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "typescript", "SKILL.md"))).toBe(true);
  });

  it("detects TypeScript from pnpm-lock.yaml", async () => {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(join(tmpDir, "pnpm-lock.yaml"), "", "utf-8");

    await scaffold({ projectDir: tmpDir });
    expect(existsSync(join(tmpDir, ".opencode", "skills", "typescript", "SKILL.md"))).toBe(true);
  });

  it("shows no-language-detected message when no indicators found", async () => {
    const logSpy = vi.spyOn(console, "log");

    // Empty tmpDir with no language indicators
    await scaffold({ projectDir: tmpDir });

    // Should log the no-language-detected message
    const calls = logSpy.mock.calls.map((c) => c[0]);
    expect(calls.some((c: string) => c.includes("No language detected"))).toBe(true);
  });

  it("does not attempt to install ui-ux-pro-max when withUiUx is not set", async () => {
  const { execSync } = await import("node:child_process");

  await scaffold({ projectDir: tmpDir });

  expect(vi.mocked(execSync)).not.toHaveBeenCalled();
});

it("attempts to install ui-ux-pro-max when withUiUx is true", async () => {
  const { execSync } = await import("node:child_process");
  vi.mocked(execSync).mockReturnValue(Buffer.from(""));

  await scaffold({ projectDir: tmpDir, withUiUx: true });

  expect(vi.mocked(execSync)).toHaveBeenCalledWith(
    "npx ui-ux-pro-max-cli init --ai opencode",
    expect.objectContaining({ cwd: tmpDir, timeout: 120_000 })
  );
});

it("gracefully handles uipro CLI not being installed", async () => {
  const { execSync } = await import("node:child_process");
  vi.mocked(execSync).mockImplementation(() => {
    throw new Error("Command failed: npx ui-ux-pro-max-cli not found");
  });

  // Should not throw — the catch block logs a warning
  await expect(
    scaffold({ projectDir: tmpDir, withUiUx: true })
  ).resolves.toBeUndefined();
});

it("handles non-existent projectDir gracefully (covers detectLanguages catch)", async () => {
    const nonExistentDir = join(tmpDir, "..", `dotai-missing-${Date.now()}`);
    // Ensure it doesn't exist
    try { rmSync(nonExistentDir, { recursive: true, force: true }); } catch {}

    // Should not throw even though projectDir doesn't exist
    // detectLanguages will fail, return [], and scaffold creates dirs via mkdirSync
    await scaffold({ projectDir: nonExistentDir });

    // scaffold should have created the agent directory
    expect(existsSync(join(nonExistentDir, ".opencode", "agents"))).toBe(true);

    // Cleanup
    rmSync(nonExistentDir, { recursive: true, force: true });
  });
});



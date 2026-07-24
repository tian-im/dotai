import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock child_process for generate-checklist tool
vi.mock("node:child_process", () => ({
  execSync: vi.fn(),
}));

import { CodingPrinciplesPlugin } from "./index.js";

type Executor = (args: Record<string, unknown>, context: { directory: string }) => Promise<string>;

async function getTool(name: string): Promise<{ execute: Executor }> {
  // The plugin ignores its input, so a minimal mock is fine
  const plugin = await CodingPrinciplesPlugin({} as never);
  return plugin.tool![name] as unknown as { execute: Executor };
}

// ── principle-search ──────────────────────────────────────────────────

describe("principle-search", () => {
  async function search(query?: string, filePath?: string): Promise<string> {
    const tool = await getTool("principle-search");
    return tool.execute({ query, filePath }, { directory: "/test" });
  }

  it("returns all principles when query is empty", async () => {
    const result = await search();
    expect(result).toContain("Relevant principles");
    expect(result).toContain(".ai/git.md");
    expect(result).toContain(".ai/code-review.md");
    expect(result).toContain(".ai/pull-requests.md");
    expect(result).toContain(".ai/security.md");
    expect(result).toContain(".ai/testing.md");
    expect(result).toContain(".ai/documentation.md");
    expect(result).toContain(".ai/api-design.md");
    expect(result).toContain(".ai/performance.md");
    expect(result).toContain(".ai/feature-flags.md");
  });

  it("returns all principles when query is undefined", async () => {
    const result = await search(undefined);
    expect(result).toContain("Relevant principles");
  });

  it("filters by query keyword matching name", async () => {
    const result = await search("security");
    expect(result).toContain(".ai/security.md");
    expect(result).not.toContain(".ai/git.md");
  });

  it("filters by query keyword matching keyword list", async () => {
    const result = await search("auth");
    expect(result).toContain(".ai/security.md");
  });

  it("filters by query keyword matching description", async () => {
    const result = await search("scalability");
    expect(result).toContain(".ai/performance.md");
  });

  it("returns no-match message when query matches nothing", async () => {
    const result = await search("zzzznotfound");
    expect(result).toContain("No matching principles");
    expect(result).toContain("zzzznotfound");
    // Should list all available principles as fallback
    expect(result).toContain(".ai/git.md");
    expect(result).toContain(".ai/security.md");
  });

  it("boosts file-type relevant results to the top", async () => {
    // With no query, all principles are returned.
    // .go file should boost performance.md  (name "performance" ≈ "performance" keyword)
    // and testing.md (name "testing" ≈ "testing" keyword) to the top.
    const result = await search("", "src/app.go");
    const lines = result.split("\n").filter((l) => l.includes(".ai/"));
    const perfIdx = lines.findIndex((l) => l.includes(".ai/performance.md"));
    const gitIdx = lines.findIndex((l) => l.includes(".ai/git.md"));
    // performance.md should appear before git.md due to .go → performance boost
    expect(perfIdx).toBeGreaterThanOrEqual(0);
    expect(gitIdx).toBeGreaterThanOrEqual(0);
    expect(perfIdx).toBeLessThan(gitIdx);
  });

  it("handles filePath with no matching extension map entry", async () => {
    const result = await search("test", "src/app.unknown");
    expect(result).toContain(".ai/testing.md");
  });

  it("handles filePath being undefined gracefully", async () => {
    const result = await search("test");
    expect(result).toContain(".ai/testing.md");
  });

  it("matches case-insensitively", async () => {
    const result = await search("SECURITY");
    expect(result).toContain(".ai/security.md");
  });

  it("matches partial keywords as substring", async () => {
    const result = await search("auth");
    expect(result).toContain(".ai/security.md");
  });

  it("deduplicates results when file boost overlaps with match", async () => {
    const result = await search("testing", "src/app.ts");
    // testing.md should only appear once
    const matches = result.match(/\.ai\/testing\.md/g);
    expect(matches).toHaveLength(1);
  });

  it("handles query with extra whitespace", async () => {
    const result = await search("  security  ");
    expect(result).toContain(".ai/security.md");
  });

  it("includes routing hint in output", async () => {
    const result = await search("git");
    expect(result).toContain("coding-principles");
  });
});

// ── generate-checklist ────────────────────────────────────────────────

describe("generate-checklist", () => {
  let execSync: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    const childProcess = await import("node:child_process");
    execSync = childProcess.execSync as ReturnType<typeof vi.fn>;
    execSync.mockReset();
  });

  async function generate(dir = "/test"): Promise<string> {
    const tool = await getTool("generate-checklist");
    return tool.execute({}, { directory: dir });
  }

  it("returns no-changes message when no files changed", async () => {
    execSync.mockReturnValue("");
    const result = await generate();
    expect(result).toContain("No staged or working-tree changes");
  });

  it("returns no-changes message when only whitespace lines", async () => {
    execSync.mockReturnValue("  \n  \n");
    const result = await generate();
    expect(result).toContain("No staged or working-tree changes");
  });

  it("handles git command failure gracefully", async () => {
    execSync.mockImplementation(() => {
      throw new Error("not a git repository");
    });
    const result = await generate();
    expect(result).toContain("No staged or working-tree changes");
  });

  it("includes tests item for backend changes", async () => {
    execSync.mockReturnValue("src/app.rb");
    const result = await generate();
    expect(result).toContain("Tests");
    expect(result).toContain("Changelog");
    expect(result).toContain("CI");
  });

  it("includes tests item for frontend changes", async () => {
    execSync.mockReturnValue("src/component.tsx");
    const result = await generate();
    expect(result).toContain("Tests");
    expect(result).toContain("Screenshots");
  });

  it("includes tests for JS changes", async () => {
    execSync.mockReturnValue("src/app.js");
    const result = await generate();
    expect(result).toContain("Tests");
  });

  it("lists changed files in output", async () => {
    execSync.mockReturnValue("src/app.rb");
    const result = await generate();
    expect(result).toContain("`src/app.rb`");
  });

  describe("migration changes", () => {
    it("detects migration in path name", async () => {
      execSync.mockReturnValue("db/migrate/001_add_users.rb");
      const result = await generate();
      expect(result).toContain("Database");
      expect(result).toContain("reversible");
    });

    it("detects schema changes", async () => {
      execSync.mockReturnValue("db/schema.rb");
      const result = await generate();
      expect(result).toContain("Database");
    });
  });

  describe("dependency changes", () => {
    it("detects Gemfile changes", async () => {
      execSync.mockReturnValue("Gemfile");
      const result = await generate();
      expect(result).toContain("Dependencies");
    });

    it("detects go.mod changes", async () => {
      execSync.mockReturnValue("go.mod");
      const result = await generate();
      expect(result).toContain("Dependencies");
    });

    it("detects requirements.txt changes", async () => {
      execSync.mockReturnValue("requirements.txt");
      const result = await generate();
      expect(result).toContain("Dependencies");
    });

    it("detects Cargo.toml changes", async () => {
      execSync.mockReturnValue("Cargo.toml");
      const result = await generate();
      expect(result).toContain("Dependencies");
    });
  });

  describe("lockfile changes", () => {
    it("detects yarn.lock changes", async () => {
      execSync.mockReturnValue("yarn.lock");
      const result = await generate();
      expect(result).toContain("Dependencies");
      expect(result).toContain("Security");
    });

    it("detects package-lock.json", async () => {
      execSync.mockReturnValue("package-lock.json");
      const result = await generate();
      expect(result).toContain("Security");
    });

    it("detects Gemfile.lock", async () => {
      execSync.mockReturnValue("Gemfile.lock");
      const result = await generate();
      expect(result).toContain("Security");
    });

    it("detects go.sum", async () => {
      execSync.mockReturnValue("go.sum");
      const result = await generate();
      expect(result).toContain("Security");
    });

    it("detects Cargo.lock", async () => {
      execSync.mockReturnValue("Cargo.lock");
      const result = await generate();
      expect(result).toContain("Security");
    });
  });

  describe("config changes", () => {
    it("detects .yml changes", async () => {
      execSync.mockReturnValue("config/deploy.yml");
      const result = await generate();
      expect(result).toContain("Feature flag");
    });

    it("detects .env changes", async () => {
      execSync.mockReturnValue(".env");
      const result = await generate();
      expect(result).toContain("Feature flag");
    });

    it("detects .json5 changes", async () => {
      execSync.mockReturnValue("config.json5");
      const result = await generate();
      expect(result).toContain("Feature flag");
    });
  });

  it("handles all file types simultaneously", async () => {
    execSync.mockReturnValue([
      "src/app.rb",
      "src/component.tsx",
      "db/migrate/001.rb",
      "Gemfile",
      "yarn.lock",
      ".env",
    ].join("\n"));
    const result = await generate();
    expect(result).toContain("Tests");
    expect(result).toContain("Database");
    expect(result).toContain("Dependencies");
    expect(result).toContain("Security");
    expect(result).toContain("Screenshots");
    expect(result).toContain("Feature flag");
    expect(result).toContain("Changelog");
    expect(result).toContain("CI");
  });

  it("does not flag backend for test files in spec dirs", async () => {
    execSync.mockReturnValue("spec/models/user_spec.rb");
    const result = await generate();
    // No "Tests" item (since hasBackend is false for spec files)
    expect(result).not.toContain("Add or update tests");
  });
});

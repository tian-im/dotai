/**
 * Tests for the setup.ts CLI entry point (main function).
 *
 * These tests import setup.ts with different process.argv values to
 * exercise the main() function. We mock node:fs so that when main()
 * calls scaffold(), no actual file operations happen.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// One mock at the top level — default: safe no-op fs
vi.mock("node:fs", () => ({
  readFileSync: vi.fn(),
  existsSync: vi.fn().mockReturnValue(true),
  mkdirSync: vi.fn(),
  copyFileSync: vi.fn(),
  writeFileSync: vi.fn(),
  readdirSync: vi.fn().mockReturnValue([]),
}));

describe("setup main CLI", () => {
  let out: string[];
  let err: string[];

  beforeEach(() => {
    out = [];
    err = [];
    vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
      out.push(args.map(String).join(" "));
    });
    vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
      err.push(args.map(String).join(" "));
    });
    process.exit = vi.fn() as unknown as (code?: number) => never;
  });

  it("shows help text with --help flag", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "--help"];

    await import("./setup.js");

    expect(out.join("")).toContain("@dotai/opencode-coding-principles — setup");
  });

  it("shows help text with -h flag", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "-h"];

    await import("./setup.js");

    expect(out.join("")).toContain("@dotai/opencode-coding-principles — setup");
  });

  it("handles --lang flag with arguments", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "--lang", "ruby", "--quiet"];

    await import("./setup.js");

    // --quiet suppresses output, so out should be empty
    expect(out.length).toBe(0);
  });

  it("handles long-form --quiet flag", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "--quiet"];

    await import("./setup.js");

    expect(out.length).toBe(0);
  });

  it("handles short-form -q flag", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "-q"];

    await import("./setup.js");

    expect(out.length).toBe(0);
  });

  it("reports error when scaffold throws", async () => {
    vi.resetModules();

    // Get a fresh mock instance and make existsSync throw
    const fsMock = await import("node:fs");
    (fsMock.existsSync as ReturnType<typeof vi.fn>).mockReset();
    (fsMock.existsSync as ReturnType<typeof vi.fn>).mockImplementation(() => {
      throw new Error("fs error");
    });

    process.argv = ["node", "test"];

    await import("./setup.js");

    // Should print the error and call process.exit(1)
    expect(err.some((m) => m.includes("fs error"))).toBe(true);
    expect(process.exit).toHaveBeenCalledWith(1);
  });

  it("handles --lang with quiet flag via main", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "--lang", "ruby", "--lang", "go", "--quiet"];

    await import("./setup.js");

    expect(out.length).toBe(0);
  });

  it("parses --with-ui-ux flag", async () => {
    vi.resetModules();
    process.argv = ["node", "test", "--with-ui-ux", "--quiet"];

    await import("./setup.js");

    // --quiet suppresses output, so out should be empty (no crash)
    expect(out.length).toBe(0);
  });
});

#!/usr/bin/env node

/**
 * CLI entry point for @dotai/opencode-coding-principles.
 * Supports: setup, --help
 */

async function main() {
  const command = process.argv[2];

  if (command === "setup") {
    // Delegate to setup.ts which handles its own argv
    await import("./setup.js");
  } else if (!command || command === "--help" || command === "-h") {
    console.log(`
@dotai/opencode-coding-principles

AI coding principles for opencode. Provides modular instruction files,
a routing skill, custom agents, and language-specific guidance.

Usage:
  opencode-coding-principles setup   Scaffold AI principles into your project
  opencode-coding-principles --help  Show this help

For plugin usage, add to opencode.json:
  { "plugin": ["@dotai/opencode-coding-principles"] }
`);
  } else {
    console.error(`Unknown command: ${command}`);
    console.error("Run `opencode-coding-principles --help` for usage.");
    process.exit(1);
  }
}

main();

export {};

/**
 * @dotai/opencode-coding-principles — opencode plugin entry point.
 *
 * Registers custom tools:
 *   - principle-search: Find relevant coding principles by file path or query
 *   - generate-checklist: Generate a pre-submission checklist from the current diff
 *
 * Adapts GitLab's AI configuration patterns into a generic, reusable system.
 */

import { type Plugin } from "@opencode-ai/plugin";
import { tool } from "@opencode-ai/plugin/tool";

export const CodingPrinciplesPlugin: Plugin = async (_input) => {
  return {
    tool: {
      /**
       * principle-search — search relevant coding principles.
       *
       * The agent can call this to discover which principles apply to the
       * code it's working on.
       */
      "principle-search": tool({
        description:
          "Search coding principles relevant to a file path or topic. " +
          "Returns the names and brief summaries of matching principle files " +
          "from the project's .ai/ directory so the agent knows what to load.",
        args: {
          query: tool.schema
            .string()
            .describe(
              "Search query, e.g. 'database migrations', 'authentication', 'api design'"
            ),
          filePath: tool.schema
            .string()
            .optional()
            .describe(
              "Optional file path to scope the search. When provided, results " +
                "are filtered to principles that apply to this type of file."
            ),
        },
        async execute(args, context) {
          const { query, filePath } = args;

          // Map file extensions to relevant principle keywords
          const extensionMap: Record<string, string[]> = {
            ".rb": ["ruby", "testing"],
            ".py": ["python", "testing"],
            ".ts": ["typescript", "testing", "api-design"],
            ".tsx": ["typescript", "testing", "accessibility", "component-architecture"],
            ".js": ["typescript", "testing"],
            ".jsx": ["typescript", "testing", "accessibility", "component-architecture"],
            ".go": ["go", "testing", "performance"],
            ".md": ["documentation"],
            ".sql": ["performance", "testing"],
          };

          // Infer relevant principles from file extension
          let fileKeywords: string[] = [];
          if (filePath) {
            for (const [ext, keywords] of Object.entries(extensionMap)) {
              if (filePath.endsWith(ext)) {
                fileKeywords = keywords;
                break;
              }
            }
          }

          // All available principles
          const allPrinciples = [
            {
              name: "debugging.md",
              description:
                "Systematic debugging — 4-phase root cause investigation, hypothesis testing, the 3-fix rule",
              keywords: [
                "debug",
                "debugging",
                "bug",
                "root cause",
                "fix",
                "error",
                "investigation",
                "troubleshooting",
              ],
            },
            {
              name: "verification.md",
              description:
                "Verification before completion — evidence before claims, gate function, running verification commands",
              keywords: [
                "verify",
                "verification",
                "completion",
                "done",
                "evidence",
                "check",
                "confirm",
              ],
            },
            {
              name: "design.md",
              description:
                "Design before implementation — explore, clarify, propose, present, approve before writing code",
              keywords: [
                "design",
                "architecture",
                "approach",
                "planning",
                "spec",
                "brainstorm",
                "approval",
              ],
            },
            {
              name: "planning.md",
              description:
                "Implementation planning — decomposing designs into bite-sized tasks, file structure, no-placeholders rule",
              keywords: [
                "plan",
                "planning",
                "task",
                "decomposition",
                "implementation",
                "step",
              ],
            },
            {
              name: "receiving-review.md",
              description:
                "Receiving code review feedback — technical evaluation, push back, YAGNI check, no performative agreement",
              keywords: [
                "review",
                "feedback",
                "cr",
                "code-review",
                "receiving",
                "push back",
                "yagni",
              ],
            },
            {
              name: "git.md",
              description: "Git workflow, commits, branch naming, changelogs",
              keywords: [
                "git",
                "commit",
                "branch",
                "changelog",
                "version",
                "trailers",
              ],
            },
            {
              name: "code-review.md",
              description:
                "Code review methodology — review layers, verdicts, minimal change principle",
              keywords: ["review", "code-review", "feedback", "cr"],
            },
            {
              name: "pull-requests.md",
              description:
                "PR/MR workflow and pre-submission checklist — description, labels, screenshots",
              keywords: [
                "pr",
                "pull-request",
                "merge-request",
                "mr",
                "checklist",
                "submission",
              ],
            },
            {
              name: "security.md",
              description:
                "Secure coding — authentication, authorization, input validation, data protection, dependencies",
              keywords: [
                "security",
                "auth",
                "authentication",
                "permissions",
                "encryption",
                "xss",
                "sqli",
                "csrf",
                "owasp",
              ],
            },
            {
              name: "testing.md",
              description:
                "Testing patterns — unit, integration, e2e, best practices, coverage",
              keywords: [
                "test",
                "testing",
                "spec",
                "coverage",
                "unit",
                "integration",
                "e2e",
              ],
            },
            {
              name: "documentation.md",
              description:
                "Documentation style and completeness — README, API docs, ADRs, changelogs",
              keywords: [
                "docs",
                "documentation",
                "readme",
                "adr",
                "changelog",
                "writing",
              ],
            },
            {
              name: "api-design.md",
              description:
                "REST and GraphQL API conventions — URLs, methods, status codes, schema design",
              keywords: [
                "api",
                "rest",
                "graphql",
                "endpoint",
                "mutation",
                "query",
                "schema",
              ],
            },
            {
              name: "performance.md",
              description:
                "Performance and scalability — caching, N+1 queries, pagination, profiling",
              keywords: [
                "performance",
                "scalability",
                "caching",
                "optimization",
                "n+1",
                "latency",
                "profiling",
              ],
            },
            {
              name: "react-performance.md",
              description:
                "React performance optimization — waterfalls, bundle size, re-renders, server/client patterns, JS micro-optimizations",
              keywords: [
                "react",
                "performance",
                "waterfall",
                "bundle",
                "tree-shaking",
                "rerender",
                "memo",
                "useMemo",
                "nextjs",
                "next.js",
              ],
            },
            {
              name: "component-architecture.md",
              description:
                "React component architecture — composition, compound components, state management, React 19 patterns",
              keywords: [
                "component",
                "composition",
                "compound",
                "architecture",
                "prop",
                "react19",
                "forwardRef",
              ],
            },
            {
              name: "accessibility.md",
              description:
                "Accessibility and web interface guidelines — ARIA, focus, forms, animation, typography, dark mode, i18n",
              keywords: [
                "accessibility",
                "a11y",
                "aria",
                "focus",
                "form",
                "keyboard",
                "dark-mode",
                "i18n",
                "typography",
                "ux",
                "ui",
              ],
            },
            {
              name: "feature-flags.md",
              description:
                "Feature flag lifecycle — create, develop, test, roll out, clean up",
              keywords: [
                "feature-flag",
                "toggle",
                "rollout",
                "experiment",
                "canary",
                "flag",
              ],
            },
          ];

          // Filter by query keywords
          const q = (query || "").toLowerCase();
          const queryWords = q.split(/\s+/).filter(Boolean);

          const matched = queryWords.length
            ? allPrinciples.filter((p) =>
                queryWords.some(
                  (w) =>
                    p.name.toLowerCase().includes(w) ||
                    p.keywords.some((k) => k.includes(w)) ||
                    p.description.toLowerCase().includes(w)
                )
              )
            : allPrinciples;

          // Boost file-type matches to the top
          const prioritized = [
            ...matched.filter((p) =>
              fileKeywords.some((fk) =>
                p.name.replace(".md", "").includes(fk)
              )
            ),
            ...matched.filter(
              (p) =>
                !fileKeywords.some((fk) =>
                  p.name.replace(".md", "").includes(fk)
                )
            ),
          ];

          // No dedup needed — the two partitions are complementary,
          // so no principle can appear in both.
          const deduped = prioritized;

          if (deduped.length === 0) {
            return [
              `## No matching principles`,
              "",
              `No principles found matching "${query}".`,
              "",
              "Available principles:",
              ...allPrinciples.map(
                (p) => `- \`.ai/${p.name}\` — ${p.description}`
              ),
            ].join("\n");
          }

          const fileHint = filePath ? ` for \`${filePath}\`` : "";

          return [
            `## Relevant principles${fileHint}`,
            "",
            ...deduped.map(
              (p, i) =>
                `${i + 1}. **\`.ai/${p.name}\`** — ${p.description}`
            ),
            "",
            `_Use the \`skill\` tool to load the \`coding-principles\` skill for routing._`,
          ].join("\n");
        },
      }),

      /**
       * generate-checklist — generate a pre-submission checklist.
       *
       * The agent can call this to scaffold a checklist before opening a PR.
       * It looks at what files changed and returns relevant check items.
       */
      "generate-checklist": tool({
        description:
          "Generate a pre-submission checklist based on the current changes. " +
          "Scans git diff to detect what kind of changes are present and returns " +
          "a markdown checklist with relevant items. Call this before opening a PR.",
        args: {},
        async execute(_args, context) {
          const { execSync } = await import("node:child_process");

          // Try to get a summary of changed files
          let changedFiles = "";
          try {
            // Check staged changes first
            changedFiles = execSync(
              "git --no-pager diff --name-only --cached",
              { encoding: "utf-8", cwd: context.directory }
            ).trim();
            // If no staged changes, check working tree
            if (!changedFiles) {
              changedFiles = execSync(
                "git --no-pager diff --name-only",
                { encoding: "utf-8", cwd: context.directory }
              ).trim();
            }
            // If still nothing, check untracked files
            if (!changedFiles) {
              changedFiles = execSync(
                "git ls-files --others --exclude-standard",
                { encoding: "utf-8", cwd: context.directory }
              ).trim();
            }
          } catch {
            changedFiles = "";
          }

          const files = changedFiles
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean);

          if (!files.length) {
            return [
              "## Pre-submission Checklist",
              "",
              "No staged or working-tree changes detected.",
              "",
              "Stage your changes first using \`git add\`, then run this tool again.",
            ].join("\n");
          }

          const hasBackend = files.some(
            (f) =>
              /\.(rb|py|go|rs|java|php)$/i.test(f) &&
              !/spec\/|test\/|__tests__/i.test(f)
          );
          const hasFrontend = files.some(
            (f) =>
              /\.(ts|tsx|js|jsx|vue|scss|css|html)$/i.test(f) &&
              !/spec\/|test\/|__tests__/i.test(f)
          );
          const hasMigrations = files.some((f) =>
            /migrate|migration|schema/.test(f)
          );
          const hasDeps = files.some((f) =>
            /(Gemfile|package\.json|go\.mod|requirements\.txt|Cargo\.toml)/.test(
              f
            )
          );
          const hasLockfiles = files.some(
            (f) =>
              /(yarn\.lock|package-lock\.json|Gemfile\.lock|go\.sum|Cargo\.lock)/.test(
                f
              )
            );
          const hasConfig = files.some((f) =>
            /\.(yml|yaml|json5?|toml|ini|env)/.test(f)
          );

          const checklist: string[] = [];

          if (hasBackend || hasFrontend) {
            checklist.push(
              "- [ ] **Tests**: Add or update tests for the code changes"
            );
          }

          if (hasMigrations) {
            checklist.push(
              "- [ ] **Database**: Check migration is reversible and performant"
            );
            checklist.push(
              "- [ ] **Database**: Request review if querying large tables"
            );
          }

          if (hasDeps || hasLockfiles) {
            checklist.push(
              "- [ ] **Dependencies**: Review new dependencies for license, security, and maintenance status"
            );
          }

          if (hasLockfiles) {
            checklist.push(
              "- [ ] **Security**: Flag for security review (lockfile changes may introduce vulnerabilities)"
            );
          }

          if (hasFrontend) {
            checklist.push(
              "- [ ] **Screenshots**: Attach before/after screenshots for UI changes"
            );
          }

          checklist.push(
            "- [ ] **Changelog**: Add changelog entry if user-facing or breaking"
          );

          if (hasConfig) {
            checklist.push(
              "- [ ] **Feature flag**: Put risky or incomplete behavior behind a feature flag"
            );
          }

          checklist.push("- [ ] **CI**: All checks passing");

          return [
            "## Pre-submission Checklist",
            "",
            "Files changed:",
            ...files.map((f) => `- \`${f}\``),
            "",
            ...checklist,
            "",
            "---",
            "_Auto-generated by `generate-checklist`. Review and adjust before submitting._",
          ].join("\n");
        },
      }),
    },
  };
};

export default CodingPrinciplesPlugin;

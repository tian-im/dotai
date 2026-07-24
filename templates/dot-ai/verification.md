# Verification Before Completion

**Core principle:** Evidence before claims, always. Verify before declaring
success, committing, or moving to the next task.

Violating the letter of this rule is violating the spirit of this rule.

---

## The Iron Law

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

If you haven't run the verification command in this message, you cannot
claim it passes.

---

## The Gate Function

Before claiming any status or expressing satisfaction:

1. **IDENTIFY**: What command proves this claim?
2. **RUN**: Execute the full command (fresh, complete)
3. **READ**: Full output, check exit code, count failures
4. **VERIFY**: Does output confirm the claim?
   - If NO: State actual status with evidence
   - If YES: State claim WITH evidence
5. **ONLY THEN**: Make the claim

Skip any step = lying, not verifying.

---

## When to apply

Apply this rule ALWAYS before:

- Any variation of "done", "complete", "fixed", "passing"
- Any expression of satisfaction ("great!", "perfect!", "looks good")
- Committing, creating a PR, or marking a task complete
- Moving to the next task
- Reporting progress to a teammate

The rule applies to exact phrases, paraphrases, synonyms, and any
communication suggesting completion or correctness.

---

## Common failures

| Claim | Requires | Not sufficient |
|-------|----------|----------------|
| "Tests pass" | Test command output: 0 failures | Previous run, "should pass" |
| "Linter clean" | Linter output: 0 errors | Partial check, extrapolation |
| "Build succeeds" | Build command: exit 0 | Linter passing, logs look good |
| "Bug fixed" | Test reproduces original symptom: passes | Code changed, assumed fixed |
| "Agent completed task" | VCS diff shows changes | Agent reports "success" |

---

## Rationalization table

| Excuse | Reality |
|--------|---------|
| "Should work now" | RUN the verification |
| "I'm confident" | Confidence ≠ evidence |
| "Just this once" | No exceptions |
| "Linter passed" | Linter ≠ compiler/type-checker |
| "Agent said success" | Verify independently — agent reports can be wrong |
| "Partial check is enough" | Partial proves nothing |
| "I'm tired" | Exhaustion is not an excuse for false claims |

---

## Red Flags — STOP

If you catch yourself using any of these patterns, STOP and verify first:

- "Should", "probably", "seems to", "looks correct"
- Expressing satisfaction before verification ("Great!", "Perfect!",
  "Done!", "All set!")
- About to commit or push without running the relevant verification
- Trusting an agent's success report without checking the diff
- Relying on partial verification ("the linter passed so the build is
  probably fine")
- Thinking "just this once" or "this is different"

**All of these mean: STOP. Run the verification command. Read the output.
Then make the claim.**

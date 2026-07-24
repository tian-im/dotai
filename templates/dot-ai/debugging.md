# Systematic Debugging Principles

Systematic methodology for finding and fixing bugs, test failures, and
unexpected behaviour. Adapted from established debugging practices.

**Core principle:** Always find root cause before attempting fixes. Symptom
fixes are failure.

---

## The Iron Law

```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

If you haven't completed root cause investigation, you cannot propose fixes.

---

## The Four Phases

Complete each phase before proceeding to the next.

### Phase 1: Root Cause Investigation

Before attempting any fix:

1. **Read error messages carefully**
   - Don't skip past errors or warnings
   - Read stack traces completely
   - Note line numbers, file paths, error codes

2. **Reproduce consistently**
   - Can you trigger it reliably? What are the exact steps?
   - If not reproducible → gather more data, don't guess

3. **Check recent changes**
   - `git diff`, recent commits, new dependencies, config changes
   - Environmental differences

4. **Gather evidence in multi-component systems**
   - When a system has multiple components (API → service → database,
     CI → build → deploy), add diagnostic instrumentation at each
     component boundary before proposing fixes
   - Log what data enters and exits each component
   - Verify environment and config propagation at each layer
   - Run once to gather evidence, THEN analyse to identify the failing
     component

5. **Trace data flow**
   - Where does the bad value originate?
   - What called this with the bad value?
   - Trace backward until you find the source
   - Fix at source, not at symptom

### Phase 2: Pattern Analysis

1. **Find working examples** — locate similar working code in the same
   codebase
2. **Compare against references** — if implementing a pattern, read the
   reference implementation completely; don't skim
3. **Identify differences** — list every difference between working and
   broken, however small
4. **Understand dependencies** — what other components, settings, config,
   or environment does this need?

### Phase 3: Hypothesis and Testing

1. **Form a single hypothesis** — "I think X is the root cause because Y"
2. **Test minimally** — make the smallest possible change to test the
   hypothesis; one variable at a time
3. **Verify before continuing** — did it work? Yes → implement fix.
   Didn't work? Form a new hypothesis
4. **When you don't know** — say "I don't understand X" and ask for help
   or research more

### Phase 4: Implementation

1. **Create a failing test case** — simplest possible reproduction of the
   bug; automated test if possible
2. **Implement a single fix** — address the root cause identified; one
   change at a time; no "while I'm here" improvements
3. **Verify the fix** — test passes? Other tests still pass? Issue
   actually resolved?
4. **If fix doesn't work** — after 3 failed fix attempts, stop and
   question whether the architecture itself is wrong (see below)

---

## The 3-Fix Rule

After 3+ failed fix attempts, STOP and question the architecture:

**Signals of an architectural problem:**
- Each fix reveals new shared state, coupling, or problems in different
  places
- Fixes require "massive refactoring" to implement
- Each fix creates new symptoms elsewhere

When this happens, question fundamentals rather than continuing to patch
symptoms. Discuss with your team before attempting more fixes.

---

## Supporting techniques

### Root cause tracing
Trace bugs backward through the call stack to find the original trigger.
Start at the symptom and ask "what caused this?" at each layer until you
reach the source of the invalid state.

### Defense in depth
After finding the root cause, add validation at multiple layers so future
violations are caught earlier and closer to their source.

### Condition-based waiting
Replace arbitrary timeouts (`sleep(1000)`, `setTimeout`) with condition
polling (wait until a predicate is true, with a reasonable upper bound).
This eliminates flaky timing dependencies.

---

## Rationalization table

| Excuse | Reality |
|--------|---------|
| "Issue is simple, don't need process" | Simple issues have root causes too. Process is fast for simple bugs. |
| "No time for process" | Systematic debugging is faster than guess-and-check thrashing. |
| "Just try this first, then investigate" | First fix sets the pattern. Do it right from the start. |
| "Multiple fixes at once saves time" | Can't isolate what worked. Causes new bugs. |
| "I see the problem, let me fix it" | Seeing symptoms ≠ understanding root cause. |
| "One more fix attempt" (after 2+ failures) | 3+ failures = architectural problem. Question pattern, don't fix again. |

---

## Red Flags — STOP and follow the process

If you catch yourself thinking any of these, STOP and return to Phase 1:

- "Quick fix for now, investigate later"
- "Just try changing X and see if it works"
- "Add multiple changes, run tests"
- "I don't fully understand but this might work"
- Proposing solutions before tracing data flow
- "One more fix attempt" (already tried 2+)

**All of these mean: STOP. Return to root cause investigation.**

---

## Verification checklist

Before marking a fix as complete:

- [ ] Root cause identified and documented
- [ ] Failing test written that reproduces the bug
- [ ] Fix addresses the root cause, not a symptom
- [ ] Test passes with the fix applied
- [ ] All other tests still pass
- [ ] One change implemented at a time (no bundled fixes)
- [ ] If 3+ fixes were attempted before success: architecture was
      questioned and discussed

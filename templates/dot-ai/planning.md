# Implementation Planning Principles

How to decompose an approved design into bite-sized implementation tasks
that can be executed, tested, and reviewed independently.

---

## Scope check

Before planning, confirm the design covers a single coherent unit of work.
If it describes multiple independent subsystems, decompose into separate
plans — one per subsystem. Each plan should produce working, testable
software on its own.

---

## File structure first

Before defining tasks, map out which files will be created or modified and
what each one is responsible for.

- Design units with clear boundaries and well-defined interfaces
- Each file should have one clear responsibility
- Files that change together should live together
- Split by responsibility, not by technical layer
- In existing codebases, follow established patterns

This structure informs the task decomposition. Each task should produce a
self-contained change that makes sense independently.

---

## Task right-sizing

A task is the smallest unit that carries its own test cycle. When drawing
task boundaries:

- Fold setup, configuration, scaffolding, and documentation steps into
  the task whose deliverable needs them
- Split only where a reviewer could meaningfully reject one task while
  approving its neighbour
- Each task ends with an independently testable deliverable

### Bite-sized granularity

Each step should be one action (2-5 minutes):

```
- Write the failing test
- Run it to make sure it fails
- Implement the minimal code to pass the test
- Run tests and make sure they pass
- Commit
```

---

## Task structure

Each task should include:

### Files
- **Create**: exact path to new files
- **Modify**: exact path + line ranges for existing files
- **Test**: exact path to test files

### Interfaces
- **Consumes**: what this task uses from earlier tasks — exact function
  signatures, types, and return values
- **Produces**: what later tasks rely on — exact names and types

### Steps
Numbered steps with the actual code to write, the exact commands to run,
and the expected output.

---

## The no-placeholders rule

Every step must contain the actual content an implementer needs. These are
**plan failures** — never write them:

- "TBD", "TODO", "implement later", "fill in details"
- "Add appropriate error handling" — specify what errors and how to handle
  them
- "Write tests for the above" — without showing the actual test code
- "Similar to Task N" — repeat the code; the implementer may be reading
  tasks out of order
- Steps that describe what to do without showing how (code blocks required
  for code steps)
- References to types, functions, or methods not defined in any task

---

## Self-review checklist

After writing the plan, review it before handing it off:

- [ ] **Spec coverage**: Can you point to a task for every requirement in
      the design?
- [ ] **Placeholder scan**: Search for "TBD", "TODO", "implement later",
      and other red flags. Fix them.
- [ ] **Type consistency**: Do types, method signatures, and property names
      in later tasks match what earlier tasks define?
- [ ] **Interface completeness**: Is every consumed interface produced by
      an earlier task?

If you find issues, fix them inline. If a requirement has no task, add the
task.

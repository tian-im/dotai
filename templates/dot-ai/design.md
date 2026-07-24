# Design Before Implementation

A lightweight design workflow: explore, clarify, propose, present, and get
approval before writing code.

**Core principle:** Don't start implementing until you have a design your
team has approved.

---

## The Iron Law

```
NO IMPLEMENTATION WITHOUT APPROVED DESIGN FIRST
```

If you haven't presented a design and received approval, you cannot write
implementation code. This applies regardless of perceived simplicity.

---

## The design process

### 1. Explore project context
Check existing files, documentation, recent commits, and established
patterns before proposing anything.

### 2. Ask clarifying questions
Understand the purpose, constraints, and success criteria. Ask one
question at a time. Prefer multiple-choice questions when possible.

### 3. Scope check
If the request describes multiple independent subsystems (e.g., "build a
platform with chat, file storage, billing, and analytics"), flag this
immediately. Help decompose into independent pieces before designing any
one piece.

### 4. Propose 2-3 approaches
Present options with trade-offs and your recommendation. Lead with your
recommended option and explain why.

- Apply YAGNI ruthlessly: remove unnecessary features from every approach
- Start simple; complexity is easier to add than to remove

### 5. Present the design
Scale each section to its complexity — a few sentences if straightforward,
up to 200-300 words if nuanced. Ask after each section whether it looks
right. Cover: architecture, components, data flow, error handling, testing.

### 6. Design for isolation
Break the system into smaller units that each have one clear purpose,
communicate through well-defined interfaces, and can be understood and
tested independently. For each unit you should be able to answer: what
does it do, how do you use it, and what does it depend on?

### 7. Get approval
Do not proceed until the design is approved. If rejected, revise and
re-present.

---

## The anti-pattern: "This is too simple to need a design"

Every project goes through this process. A todo list, a single-function
utility, a config change — all of them. "Simple" projects are where
unexamined assumptions cause the most wasted work. The design can be brief
(a few sentences for truly simple changes), but you MUST present it and
get approval.

---

## Working in existing codebases

- Explore the current structure before proposing changes. Follow existing
  patterns.
- Where existing code has problems that affect the work (a file that's
  grown too large, unclear boundaries), include targeted improvements in
  the design — the way a good developer improves code they're working in.
- Don't propose unrelated refactoring. Stay focused on what serves the
  current goal.

---

## Verification checklist

Before writing implementation code:

- [ ] Project context explored and understood
- [ ] Clarifying questions asked and answered
- [ ] Scope confirmed (not too large for a single pass)
- [ ] Approaches proposed with trade-offs documented
- [ ] Design reviewed and approved
- [ ] Design decisions committed or documented

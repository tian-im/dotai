# Receiving Code Review Feedback

How to respond to code review feedback with technical rigour, not
performative agreement. Complements the code review methodology in
`.ai/code-review.md`.

**Core principle:** Verify before implementing. Ask before assuming.
Technical correctness over social comfort.

---

## The response pattern

When receiving code review feedback:

1. **READ**: Complete feedback without reacting
2. **UNDERSTAND**: Restate the requirement in your own words (or ask for
   clarification)
3. **VERIFY**: Check the requirement against codebase reality
4. **EVALUATE**: Is the feedback technically sound for THIS codebase?
5. **RESPOND**: Technical acknowledgment or reasoned pushback
6. **IMPLEMENT**: One item at a time, test each

---

## Forbidden responses

**NEVER:**
- "You're absolutely right!" — performative agreement
- "Great point!" / "Excellent feedback!" — empty praise
- "Let me implement that now" — before verification

**INSTEAD:**
- Restate the technical requirement
- Ask clarifying questions
- Push back with technical reasoning if the feedback is wrong
- Just start working (actions speak louder than words)

---

## Handling unclear feedback

If any item is unclear: STOP. Do not implement anything yet. Ask for
clarification on all unclear items first.

Items may be related. Partial understanding can lead to wrong
implementation.

**Example:**
> Reviewer: "Fix items 1-6"
> You understand 1, 2, 3, 6. Unclear on 4 and 5.
>
> ❌ Wrong: Implement 1, 2, 3, 6 now, ask about 4 and 5 later
> ✅ Right: "I understand items 1, 2, 3, 6. Need clarification on 4 and 5
>    before proceeding."

---

## Source-specific handling

### From a teammate or trusted reviewer
- Implement after understanding
- Still ask if scope is unclear
- No performative agreement
- Skip to action or technical acknowledgment

### From an external reviewer
Before implementing:
1. Is the suggestion technically correct for this codebase?
2. Does it break existing functionality?
3. What was the reason for the current implementation?
4. Does it work in all relevant environments?
5. Does the reviewer understand the full context?

If the suggestion seems wrong, push back with technical reasoning. If you
can't easily verify, say so: "I can't verify this without [X]. Should I
investigate or proceed?"

If feedback conflicts with prior team decisions, stop and discuss with the
team first.

---

## When to push back

Push back when:
- Suggestion breaks existing functionality
- Reviewer lacks full context
- Feature is unused (YAGNI — You Aren't Gonna Need It)
- Suggestion is technically incorrect for this stack
- Legacy or compatibility reasons exist
- Feedback conflicts with architectural decisions

**How to push back:**
- Use technical reasoning, not defensiveness
- Ask specific questions
- Reference working tests or code
- Involve the team if architectural

---

## YAGNI check for "professional" features

If a reviewer suggests "implementing properly" or "making it production-ready":

1. Grep the codebase for actual usage of the feature being discussed
2. If unused: "This isn't called anywhere. Remove it (YAGNI)?"
3. If used: then implement properly

---

## Gracefully correcting your pushback

If you pushed back and were wrong:

> ✅ "You were right — I checked and it does work that way. Fixing now."

> ✅ "Verified and you're correct. My initial understanding was wrong
>    because [reason]. Fixing."

State the correction factually and move on. No long apologies, no
defending why you pushed back, no over-explaining.

---

## Implementation order

For multi-item feedback:

1. Clarify anything unclear FIRST
2. Then implement in this order:
   - Blocking issues (breakages, security)
   - Simple fixes (typos, imports)
   - Complex fixes (refactoring, logic)
3. Test each fix individually
4. Verify no regressions

---

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Performative agreement | State the requirement or just act |
| Blind implementation | Verify against codebase first |
| Batching fixes without testing | One at a time, test each |
| Assuming reviewer is always right | Check if it breaks anything |
| Avoiding pushback | Technical correctness > comfort |
| Partial implementation | Clarify all items first |
| Can't verify but proceeding anyway | State the limitation and ask |

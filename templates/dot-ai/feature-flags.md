# Feature Flag Principles

Guidelines for using feature flags (toggles, feature gates) to safely roll
out and manage changes.

---

## When to use feature flags

Use a feature flag when:

- The change is large, risky, or touches core infrastructure
- The change needs gradual rollout (canary, percentage-based)
- The change should be easy to disable without a revert deployment
- Multiple teams need to coordinate on a shared change
- The feature is behind an entitlement or subscription tier

Do NOT use a feature flag for:

- Trivial or low-risk changes (typo fixes, minor refactors)
- Changes that should always be on once deployed
- Quick experiments that will be removed within hours

---

## Flag lifecycle

### 1. Create
Every flag needs:
- A descriptive name that explains what it controls
- A brief description of the behaviour it gates
- An owner (team or individual) responsible for it
- A default state (`on` or `off`)

### 2. Develop
Develop behind an `off` flag so the feature is hidden during construction.
The default-off state means no user sees incomplete work.

### 3. Test
Test with the flag **both enabled and disabled** to ensure no regressions in
either state. Write tests that exercise both paths.

### 4. Roll out
- Start with internal / staff users
- Gradually increase to a percentage of users
- Monitor metrics, errors, and performance at each step
- Have a rollback plan (flip the flag off)

### 5. Clean up
Once the feature is fully rolled out and stable:
- Remove the flag and all gated code paths
- Delete the flag definition
- Tests should be consolidated to the new behaviour only

Do not accumulate dead flags — they create technical debt, confuse readers,
and add complexity to every code path that touches them.

---

## Naming

Use a consistent naming convention:

- `feature.<name>` — for new features
- `fix.<name>` — for bug fix rollouts
- `experiment.<name>` — for A/B tests and experiments
- `temp.<name>` — for short-lived flags (with an expiry date)

---

## Best practices

- **Default-off for new development**: New features start disabled and are
  enabled as they mature.
- **Default-on for deprecations**: When removing or replacing existing
  behaviour, start with the flag on, then disable it once the new path is
  verified.
- **Avoid flag nesting**: Having flags that depend on other flags makes the
  state space explode (2^n combinations).
- **Log flag evaluations**: Know which users saw which behaviour for
  debugging.
- **Document the roll-out plan**: Reviewers and operators should know the
  intended lifecycle of each flag.

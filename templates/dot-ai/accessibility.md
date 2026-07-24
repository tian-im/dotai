# Accessibility & Web Interface Guidelines

Audit and implementation guidelines for building accessible, well-designed user interfaces. Use this file as a checklist when reviewing UI components or designing new interfaces.

**Core principle:** Accessibility is not optional. Build for all users from the start — retrofitting accessibility is more expensive and less effective.

---

## Accessibility

### Semantic HTML
- Use semantic elements (`<button>`, `<a>`, `<label>`, `<table>`, `<nav>`, `<main>`) before resorting to ARIA. Semantic HTML provides built-in accessibility.
- Use `<button>` for actions and `<a>`/`<Link>` for navigation — never `<div onClick>`.
- Maintain a hierarchical heading structure (`<h1>`–`<h6>`) without skipping levels.
- Include a skip link for main content at the top of the page.

### Labels and descriptions
- All form controls need a `<label>` or `aria-label`.
- Icon-only buttons require `aria-label` to describe their action.
- Decorative icons need `aria-hidden="true"`.
- Images need `alt` text (or `alt=""` if decorative).
- Async updates (toasts, validation messages, loading states) need `aria-live="polite"`.

### Keyboard interaction
- All interactive elements need keyboard handlers (`onKeyDown`/`onKeyUp` in addition to `onClick`).
- Ensure logical tab order — avoid positive `tabIndex` values.
- Interactive elements must have visible focus indicators.

---

## Focus States

### Visible focus
- Every interactive element needs a visible focus state: `focus-visible:ring-*` or equivalent.
- Never use `outline: none` without providing a visible focus replacement.
- Use `:focus-visible` over `:focus` to show the focus ring only for keyboard users, not mouse clicks.
- Use `:focus-within` for compound controls (date pickers, combo boxes).

```css
/* ✅ Correct — visible only on keyboard focus */
.button:focus-visible {
  outline: 2px solid blue;
  outline-offset: 2px;
}

/* ❌ Never — removes focus without replacement */
.button:focus {
  outline: none;
}
```

---

## Forms

### Input semantics
- Every input needs a label and an appropriate `name`.
- Use the correct `type`: `email`, `tel`, `url`, `number`, `password`.
- Set `inputmode` appropriately (`inputmode="numeric"` for numeric inputs).
- Enable `autocomplete` with meaningful values (`autocomplete="email"`, `autocomplete="current-password"`).

### Usability
- Never block paste (`onPaste` with `preventDefault`).
- Labels must be clickable — use `htmlFor` on `<label>` or wrap the control.
- Disable spellcheck on non-text inputs (emails, codes, usernames): `spellCheck={false}`.
- Checkboxes and radios: label + control must share a single hit target — no dead zones between them.
- Submit button stays enabled until the request starts; show a spinner during the request.

### Error handling
- Display errors inline, next to the relevant field.
- Focus the first error field when validation fails on submit.
- Use `aria-describedby` to associate error messages with inputs.

### Placeholder guidelines
- Placeholders end with `…` and show an example pattern: `"Search…"`, `"e.g. Acme Corp…"`.
- Placeholders are not a replacement for labels — always have both.

### Navigation guards
- Warn before navigating away with unsaved changes (`beforeunload` or router guard).

---

## Animation & Motion

### Reduced motion
- Honour `prefers-reduced-motion` — either provide a reduced variant or disable the animation entirely.

```css
@media (prefers-reduced-motion: reduce) {
  .animated-element {
    animation: none;
    transition: none;
  }
}
```

### Performance
- Animate only `transform` and `opacity` — these are compositor-friendly and don't trigger layout or paint.
- Never use `transition: all` — list properties explicitly.
- Set correct `transform-origin` for scale/rotate animations.
- Animations should be interruptible — respond to user input mid-animation.

```css
/* ❌ Bad — animates everything, expensive */
.element { transition: all 0.3s; }

/* ✅ Good — only compositor properties */
.element { transition: transform 0.3s, opacity 0.3s; }
```

---

## Typography

### Character hygiene
- Use `…` (ellipsis character, `…`) not `...` (three dots).
- Use curly quotes `" "` not straight quotes `" "`.
- Use proper dashes: `—` (em dash) for breaks, `–` (en dash) for ranges.

### Spacing and layout
- Use non-breaking spaces with units and values: `10&nbsp;MB`, `⌘&nbsp;K`.
- Loading states end with `…`: `"Loading…"`, `"Saving…"`.
- Use `font-variant-numeric: tabular-nums` in tables and number comparisons to prevent layout shift.
- Use `text-wrap: balance` or `text-pretty` on headings to prevent widows.

### Content overflow
- Text containers must handle long content: `truncate`, `line-clamp-*`, or `word-break`.
- Flex children need `min-width: 0` to allow text truncation.
- Handle empty states — don't render broken UI for empty strings or arrays.
- Anticipate short, average, and very long inputs for user-generated content.

---

## Images

- Every `<img>` needs explicit `width` and `height` to prevent Cumulative Layout Shift (CLS).
- Below-fold images: use `loading="lazy"`.
- Above-fold / critical images: use `priority` or `fetchpriority="high"`.

---

## Performance

- Virtualize large lists (50+ items) using `content-visibility: auto` or a virtualization library.
- Never read layout properties during render (`getBoundingClientRect`, `offsetHeight`, `offsetWidth`, `scrollTop`).
- Batch DOM reads and writes — avoid interleaving them (layout thrashing).
- Prefer uncontrolled inputs; controlled inputs must be cheap per keystroke.
- Preconnect to CDN and asset domains: `<link rel="preconnect">`.
- Preload critical fonts: `<link rel="preload" as="font">` with `font-display: swap`.

---

## Navigation & State

- URL should reflect state: filters, tabs, pagination, expanded panels in query parameters.
- Links use `<a>`/`<Link>` — supports Cmd/Ctrl+click and middle-click.
- Deep-link all stateful UI — if using `useState` for something shareable, consider URL sync.
- Destructive actions need a confirmation modal or an undo window — never immediate.

---

## Dark Mode & Theming

- Set `color-scheme: dark` on `<html>` for dark themes (fixes scrollbar, inputs, and form controls).
- Add `<meta name="theme-color">` matching the page background.
- Native `<select>` elements need explicit `background-color` and `color` in dark mode.

```css
:root { color-scheme: light dark; }
```

---

## Locale & i18n

- Dates and times: use `Intl.DateTimeFormat` — never hardcode date formats.
- Numbers and currency: use `Intl.NumberFormat` — never hardcode number formats.
- Detect language via `Accept-Language` header or `navigator.languages`, not IP geolocation.
- Brand names, code tokens, and identifiers: wrap with `translate="no"` to prevent garbled auto-translation.

---

## Touch & Interaction

- Set `touch-action: manipulation` on interactive elements to prevent double-tap zoom delay.
- Set `-webkit-tap-highlight-color` intentionally.
- Use `overscroll-behavior: contain` on modals, drawers, and sheets.
- During drag interactions: disable text selection, apply `inert` on dragged elements.
- Use `autoFocus` sparingly — desktop only, single primary input; avoid on mobile.

---

## Safe Areas & Layout

- Full-bleed layouts need `env(safe-area-inset-*)` to account for device notches.
- Avoid unwanted scrollbars: `overflow-x: hidden` on containers, fix content overflow.
- Prefer Flex/Grid over JavaScript measurement for layout.

---

## Audit checklist

Before submitting UI changes, verify each applicable item:

- [ ] All interactive elements have visible focus indicators (no `outline: none` without replacement)
- [ ] Icon buttons have `aria-label`
- [ ] Form controls have labels (`<label>` or `aria-label`)
- [ ] Images have `alt` text (or `alt=""` for decorative)
- [ ] Heading hierarchy is logical (`<h1>` → `<h2>` → `<h3>`)
- [ ] Animations work with `prefers-reduced-motion`
- [ ] Curly quotes, proper dashes, and ellipsis character used throughout
- [ ] `color-scheme` set correctly for dark mode
- [ ] `Intl.*` used for dates, times, and numbers (no hardcoded formats)
- [ ] Touch targets are adequately sized and spaced
- [ ] Empty states handled gracefully
- [ ] URL reflects state for filterable/paginated views

---

## See also

- `.ai/design.md` — Design before implementation workflow
- `.ai/react-performance.md` — React performance and rendering patterns
- Language skill `typescript` — TypeScript and React patterns loaded by the agent

# React Component Architecture

Patterns for building flexible, maintainable React components. Avoid boolean prop proliferation through composition, state lifting, and well-designed APIs.

**Core principle:** Boolean props are a code smell — compose instead.

---

## The Iron Law

```
NO BOOLEAN PROPS FOR BEHAVIOUR VARIATION
```

If you're adding a boolean prop to change how a component renders, stop and compose instead. Boolean props are the leading cause of component complexity.

---

## Component Architecture

### Avoid boolean props for behaviour variation

When a component grows boolean props to handle different modes, extract those modes into separate components that share structure through composition.

```typescript
// ❌ Boolean prop proliferation
<Dialog
  variant="modal"
  showCloseButton={true}
  closeOnOverlayClick={true}
  showIcon={true}
  preventScroll={true}
  ...
/>

// ✅ Composition — each concern is a component choice
<Modal>
  <Modal.Header withCloseButton>
    <Modal.Title>Title</Modal.Title>
  </Modal.Header>
  <Modal.Body>Content</Modal.Body>
</Modal>
```

### Use compound components

Structure complex components as a family of sub-components that share implicit state through context. The parent manages state; children declare what to render.

```typescript
// Compound component pattern
<Table>
  <Table.Header>
    <Table.Column sortKey="name">Name</Table.Column>
    <Table.Column sortKey="date">Date</Table.Column>
  </Table.Header>
  <Table.Body>
    {items.map(item => (
      <Table.Row key={item.id}>
        <Table.Cell>{item.name}</Table.Cell>
        <Table.Cell>{item.date}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>
```

Each sub-component is independently flexible. The parent (`Table`) provides context (sort state, selection) without prop drilling.

---

## State Management

### Provider is the single source of state

Only the Provider knows how state is managed. Children consume it through a generic interface — they don't care about implementation details (useState vs useReducer vs external store).

### Define a generic state interface

Separate state into three concerns:
- **State**: the raw data
- **Actions**: functions that modify state
- **Meta**: loading state, errors, timestamps

```typescript
interface TableContextValue<T> {
  state: { items: T[]; sortKey: string; sortDir: 'asc' | 'desc' };
  actions: { sort: (key: string) => void; select: (id: string) => void };
  meta: { loading: boolean; error: Error | null };
}
```

### Lift state to providers for sibling access

When multiple components need to share or modify the same state, lift it into a provider. Don't pass state through intermediate components that don't need it.

---

## Implementation Patterns

### Extract explicit variant components

Instead of a boolean flag that changes rendering, create two components:

```typescript
// ❌ Boolean flag
<Button outline={true} />

// ✅ Explicit variants
<Button variant="outline" />
// Or even better — separate components
<OutlineButton onClick={handleClick}>Cancel</OutlineButton>
<PrimaryButton onClick={handleSave}>Save</PrimaryButton>
```

### Use children for composition

Prefer `children` over render props or `renderX` props. Children are more composable, easier to type, and work naturally with JSX.

```typescript
// ❌ Render prop
<DataTable renderRow={(item) => <Row item={item} />} />

// ✅ Children composition
<DataTable>
  {items.map(item => <Row key={item.id} item={item} />)}
</DataTable>
```

---

## React 19 API Changes

> These patterns apply when using React 19+. Skip if using React 18 or earlier.

### forwardRef is no longer needed

React 19's `ref` is available as a prop directly. Remove `forwardRef` wrappers.

```typescript
// ❌ React 18 — forwardRef required
const Input = forwardRef<HTMLInputElement, Props>((props, ref) => (
  <input ref={ref} {...props} />
));

// ✅ React 19 — ref is a regular prop
function Input({ ref, ...props }: Props & { ref?: Ref<HTMLInputElement> }) {
  return <input ref={ref} {...props} />;
}
```

### use() instead of useContext()

The `use()` API can read context inside conditionals and early returns — `useContext()` cannot.

```typescript
// ❌ useContext — can't be conditional
function Component() {
  const theme = useContext(ThemeContext);
  if (!theme) return null;
  return <div className={theme} />;
}

// ✅ use() — works in conditionals and early returns
function Component() {
  if (!someCondition) return null;
  const theme = use(ThemeContext);
  return <div className={theme} />;
}
```

---

## Verification checklist

Before finalising a component's API:

- [ ] No boolean props controlling behavioural variations
- [ ] Compound components share state through context, not props
- [ ] Each sub-component has a single, clear responsibility
- [ ] State interface separates data, actions, and meta
- [ ] Variant components are explicit, not boolean flags
- [ ] Children preferred over renderX props
- [ ] React 19 APIs used where applicable (no forwardRef, use() where beneficial)

---

## See also

- `.ai/react-performance.md` — React performance optimization patterns
- `.ai/api-design.md` — General API design principles (applies to component APIs too)
- Language skill `typescript` — TypeScript and React patterns loaded by the agent

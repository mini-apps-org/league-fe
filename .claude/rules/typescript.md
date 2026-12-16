---
paths:
  - '**/*.{ts,tsx}'
---

# TypeScript Coding Rules

When writing, modifying, or refactoring TypeScript code, follow these rules strictly.

## 1. Declare functions as `const` arrow functions

Every named function is a `const` bound to an arrow function: helpers, hooks, components, and
event handlers. Do not use `function` declarations or `function` expressions.

Prefer:

```ts
export const getInitials = (name: string): string => {
  return name.slice(0, 1).toUpperCase();
};

export const useRole = (): Role | undefined => {
  const { data } = useMe();

  return data?.role;
};
```

Avoid:

```ts
export function getInitials(name: string): string {
  return name.slice(0, 1).toUpperCase();
}
```

- `const` is not hoisted. Declare a module-level helper above the code that calls it.
- A generic arrow in a `.tsx` file needs a trailing comma so it does not parse as JSX:
  `const pick = <T,>(items: T[]) => { ... }`.
- Function overloads are the only exception: they need `function` declarations.

## 2. Apply the rules consistently

These rules apply to all TypeScript and TSX code, including:

- Functions and arrow functions
- Async functions
- Promise callbacks
- Array callbacks
- React components and hooks
- Event handlers
- Utility functions

## 3. Enforcement

Rule 1 is checked during code review.

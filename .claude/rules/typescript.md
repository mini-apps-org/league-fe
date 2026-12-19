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

## 2. Check for `null` and `undefined` with `!`

Test an object, array or function value, or a union of non-empty string literals
(`'HOME' | 'AWAY'`), for "missing" with `!value` (or `value` for "present"), not
`value === null`, `value === undefined` or `value == null`.

Prefer:

```ts
if (!ownTakeover) {
  return;
}

if (!scorekeeperList || isMePending) {
  return { status: 'LOADING' };
}
```

Avoid:

```ts
if (ownTakeover === null) {
  return;
}

if (scorekeeperList === undefined || isMePending) {
  return { status: 'LOADING' };
}
```

- `!value` is also true for `0`, `''`, `NaN` and `false`. When the type can hold a number, a
  plain `string` or a boolean, keep the explicit check: `version != null` keeps a version of
  `0`, `!version` drops it. A union of string literals never holds `''`, so `!winner` is safe for
  a `MatchSide | null`.
- Where the result must be a `boolean` (an `is*` variable or field, a type guard), write
  `!!value`: `value && …` would type it as the object.
- Keep `=== null` or `=== undefined` when the two must be told apart, e.g. `undefined` for "not
  loaded yet" and `null` for "loaded, none".

## 3. Apply the rules consistently

These rules apply to all TypeScript and TSX code, including:

- Functions and arrow functions
- Async functions
- Promise callbacks
- Array callbacks
- React components and hooks
- Event handlers
- Utility functions

## 4. Enforcement

Rules 1 and 2 are checked during code review.

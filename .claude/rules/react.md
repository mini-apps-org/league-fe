---
paths:
  - '**/*.tsx'
  - 'src/**/hooks/**'
  - 'src/modules/*/services/*.hook.ts'
---

# React 19 Rules

These override the shared rules in `~/.claude/rules` where they conflict.

`[lint]` is enforced by `pnpm lint` through `eslint-plugin-react-hooks` and `jsx-a11y`. Everything
else is checked in review.

## React 19 APIs

This is a Vite SPA: there are no Server Components, `"use client"` directives or server actions.
Do not bring in Next.js patterns from docs or examples.

- `ref` is a normal prop. Do not use `forwardRef` in new components, even where the generated
  code in `src/components/ui/` still does.
- Render `<ThemeContext value={theme}>`, not `<ThemeContext.Provider>`.
- Ref callbacks use a block body. A returned function is treated as the ref's cleanup.
- When a mutation or form arrives, reach for `useOptimistic`, `useActionState` and `useFormStatus`
  before hand-rolling pending and rollback state. A `useActionState` action receives
  `(previousState, formData)` and calls the module's `services/*.api.ts` through a TanStack
  mutation (`mutateAsync`).
- `use` needs a promise from a Suspense-compatible source. Never create the promise in render.
  Data fetching stays in TanStack Query.
- Read context with `use(Context)` when the read is conditional. Unlike `useContext`, it may sit
  after an early return or inside an `if`.

## Effects

Effects only synchronise with something outside React: listeners, timers, the DOM, browser APIs.

- `[lint]` Do not call `setState` synchronously in an effect.
- Derive values during render instead of syncing them into state.
- Reset state in the event handler that causes the change, or remount with `key`.
- Do not run business logic in an effect because a value changed. Run it in the event that
  changed the value.

## State

- Server state stays in TanStack Query. Do not copy query data into `useState`.
- Local UI edits on top of server data are an override: `override ?? data.someField`.
- Query keys and fetchers live in the module's `services/<domain>.hook.ts` as `queryOptions`
  factories. Hooks and `invalidateQueries` reuse the factory's `queryKey`; never retype a key
  array.

## Memoisation

The React Compiler is not enabled, so advice that assumes it (such as "never memoise") does not
apply here. Still, do not memoise by default. Use `useMemo` or `useCallback`
only for a measured cost, or when something depends on a stable identity such as an effect
dependency or a callback ref.

## Components and hooks

- `[lint]` Only hooks are named `use*`. A plain function named `useX` trips the rules of hooks.
- `[lint]` Never define a component inside a component: it remounts on every render.
- Hooks hold logic, components render, pure helpers live outside React. Hooks never return JSX.
- Declare a component as an exported `const` arrow function with a block body and typed props.
  Do not use `function` declarations or `React.FC`:

  ```tsx
  export const UserAvatar = ({ user, className }: UserAvatarProps) => {
    return <Avatar className={className}>...</Avatar>;
  };
  ```

- Order props as values first, functions after: data, flags and `children` before callbacks
  (`on*`) and render functions. Keep that order in the props interface, the destructuring and
  every JSX call site, so a reader finds what a component shows before what it does:

  ```tsx
  interface TeamRowProps {
    team: Team;
    isSelected: boolean;
    onToggle: (teamId: string) => void;
    onDelete?: (team: Team) => void;
  }

  export const TeamRow = ({ team, isSelected, onToggle, onDelete }: TeamRowProps) => { ... };

  <TeamRow team={team} isSelected={isSelected} onToggle={handleToggle} onDelete={handleDelete} />
  ```

- One exported component per file, except small private helpers.
- `[lint]` Named exports only. No `export default` in `src/`.
- Import React APIs by name: `import { useState } from 'react'`. Never `import React` or
  `import * as React`, outside the generated `src/components/ui/`.
- Use real `<button>`, `<a>`, `<input>` and `<label>`. Icon-only buttons need `aria-label`.
- `[lint]` No `dangerouslySetInnerHTML`.
- `[lint]` No hard-coded JSX text: every string goes through i18n.

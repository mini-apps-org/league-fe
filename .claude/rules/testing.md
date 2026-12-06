---
paths:
  - '**/*.test.{ts,tsx}'
---

# Testing Rules

- Write tests only when the user asks for them. Keep the existing suite passing.
- Pure logic is tested beside its file: `utils/x.ts` → `utils/x.test.ts`.
- There is no shared test setup file. There are no MSW handlers or render helpers. If a test needs one, add it when the user asks for that test, not ahead of time.
- Components and pages are tested through what the user sees: Testing Library queries by role,
  label or text, in that order of preference. No `data-testid` unless nothing else identifies it.
- Interact with `userEvent`, never `fireEvent`.
- Assert on copy through `i18next.t(key)`, not on literal English strings.

## Summary

<!-- What changed and why, in 2-5 sentences or bullet points. Name the league-be branch or PR this depends on, if any. -->

## Diagram

<!-- If needed: a Mermaid diagram, component tree or screenshot. For a UI change, link the design canvas and the artboards it follows. Otherwise delete this section. -->

## File changes

<!-- The main areas changed and what each change does, grouped by module (modules/<domain>), shared/ and pages/ rather than file by file. Call out anything a reviewer must not miss:
- new or removed i18n keys (en.json and vi.json together)
- a new league-be error code (ERROR_CODE in src/shared/types/errors.ts, plus en and vi copy)
- design tokens (src/app/styles/), lint rules, config, env vars or dependencies
- what is intentionally unchanged -->

-

## Testing results

- [ ] `pnpm format:check`
- [ ] `pnpm lint` (zero warnings)
- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm build` (with `VITE_API_URL` set)
- [ ] Checked in the running app (`pnpm dev` against league-be) at 360-430px, in VI and EN, light and dark (for UI changes)
- [ ] Compared with the design artboards at the same width (for UI changes)

<!-- Add anything else you tested, with output or before/after screenshots. Leave a box unticked if it was not run, and say why. -->

## Notion tickets

<!-- Link each related ticket. -->

-

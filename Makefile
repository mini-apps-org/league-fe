.PHONY: ui dev build format

# The design-system style guide (src/styleguide/): every scale step, token, type role, radius
# and status tone, in light and dark. Dev only; not part of pnpm build.
ui:
	pnpm ui

dev:
	pnpm dev

# Needs VITE_API_URL set (see .env.example).
build:
	pnpm build

format:
	pnpm format

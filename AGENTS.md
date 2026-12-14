<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Overview

`cdsp-shop` is a Next.js App Router storefront project (`src/app/`).

### Tech Stack
- **Framework**: Next.js `16.5.1` (App Router, `reactCompiler: true` in `next.config.ts`)
- **UI & Language**: React `19.3.1`, TypeScript (`^5`, `strict: true`)
- **Styling**: Tailwind CSS `4.3.3` via `@tailwindcss/turbopack` (`src/app/globals.css` with `@import "tailwindcss";` and `@theme inline`)
- **Fonts**: `Geist` and `Geist_Mono` via `next/font/google` (`--font-geist-sans`, `--font-geist-mono` in `src/app/layout.tsx`)
- **Linting**: ESLint `^10` with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` (`eslint.config.mjs`)

### Commands
- `npm run dev` — Start the Next.js development server (`next dev`)
- `npm run build` — Create a production build (`next build`)
- `npm run start` — Start the production server (`next start`)
- `npm run lint` — Run ESLint (`eslint`)

### Structure & Conventions
- `src/app/` — App Router routes, `layout.tsx`, `page.tsx`, and `globals.css`.
- `public/` — Static assets served from `/`.
- Path alias `@/*` resolves to `./src/*` (`tsconfig.json`).
- Keep `<!-- BEGIN:nextjs-agent-rules -->` and `<!-- BEGIN:nextjs-agent-upgrade -->` blocks intact; `next dev` manages them automatically.

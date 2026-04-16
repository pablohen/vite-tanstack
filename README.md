# Simpsons API (TanStack Start)

Just a vibe/agent coding test drive. Browse [The Simpsons API](https://thesimpsonsapi.com/) data: characters, episodes, and locations.

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build
pnpm preview
pnpm typecheck
pnpm check        # Biome: format + lint
pnpm test
```

## Stack

- [TanStack Start](https://tanstack.com/start) + [Vite](https://vitejs.dev/) + [TanStack Router](https://tanstack.com/router) (file routes in `src/routes`)
- [React Server Components](https://react.dev/reference/rsc/server-components) via `@vitejs/plugin-rsc` for the home hub (`src/routes/index.tsx` → `src/server/simpsons-rsc.tsx`)
- [Mantine](https://mantine.dev/) for layout, lists, and theme (global styles from `@mantine/core/styles.css` in `src/routes/__root.tsx`)
- [TanStack Query](https://tanstack.com/query) with [router SSR integration](https://tanstack.com/router/latest/docs/framework/react/guide/ssr-query-integration) (`src/router.tsx`)
- [Biome](https://biomejs.dev/) for format and lint

## Project layout

| Path | Role |
| --- | --- |
| `src/routes/` | File-based routes (`characters`, `episodes`, `locations`, index hub) |
| `src/server/` | RSC trees and Mantine wrapper for streamed server UI |
| `src/lib/simpsons-api.ts` | API client for The Simpsons API |
| `src/components/` | Shared UI (header, footer, pagination, 404) |
| `src/router.tsx` | Router factory, `defaultNotFoundComponent`, Query integration |

## Docs

- [TanStack Start](https://tanstack.com/start/latest/docs/framework/react/overview)
- [TanStack Router](https://tanstack.com/router/latest/docs/framework/react/overview)

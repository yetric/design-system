# Agent guidelines

- Build pages with components from `@yetric/ui`. Lay them out with props such as `gap="md"`, not with Tailwind classes. Use a CSS Module when something is really custom.
- Colors, corners and fonts belong in `src/brand.ts`.
- Texts are in Swedish. If that changes, change `lang` in `index.html` and `locale` in `src/main.tsx` too.
- Keep dependencies few. Check what `@yetric/ui` and the browser already have first.
- Before a commit, run `pnpm lint`, `pnpm format` and `pnpm test`. The last one type checks, builds, and checks every page in a browser, including accessibility.

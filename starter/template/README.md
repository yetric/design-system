# App name

React app with Vite and [`@yetric/ui`](https://github.com/yetric/design-system).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type check, then static files in dist/
npm test          # every page in a real browser. First time: npx playwright install chromium
```

## Where things are

| File            | What                                                                |
| --------------- | ------------------------------------------------------------------- |
| `src/brand.ts`  | Name, logo, colors, corners and fonts                               |
| `src/main.tsx`  | Pages and their addresses                                           |
| `src/Shell.tsx` | Header, menu and footer                                             |
| `src/pages/`    | Example pages: overview, orders, new order, statistics and settings |
| `src/orders.ts` | Example data. Replace it with your API                              |

Add a page: create it in `src/pages`, then add it to the routes in `src/App.tsx`, the menu in `src/Shell.tsx` and the list in `tests/pages.spec.ts`.

## Hosting

`dist/` is static files, so any web server works. It must answer with `index.html` for addresses that are not files, such as `/ordrar`. In nginx: `try_files $uri /index.html;`.

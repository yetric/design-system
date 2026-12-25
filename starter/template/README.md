# App name

React app with Vite and [`@yetric/ui`](https://github.com/yetric/design-system).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type check, then static files in dist/
npm test          # every page in a real browser. First time: npx playwright install chromium
```

## Where things are

| File                    | What                                                      |
| ----------------------- | --------------------------------------------------------- |
| `src/brand.ts`          | Name, logo, colors, corners and fonts                     |
| `src/pages.tsx`         | All pages: address, name, icon and place in the menu      |
| `src/pages/`            | The pages themselves. Keep, change or delete the examples |
| `src/HeaderActions.tsx` | The buttons at the end of the header                      |
| `src/orders.ts`         | Example data. Replace it with your API                    |

Add a page: create it in `src/pages`, then add it to the lists in `src/pages.tsx` and `tests/pages.spec.ts`.

## Hosting

`dist/` is static files, so any web server works. It must answer with `index.html` for addresses that are not files, such as `/ordrar`. In nginx: `try_files $uri /index.html;`.

To put the app in a subfolder, build it with `npm run build -- --base /folder/`.

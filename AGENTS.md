# Agent Guidelines

## Pre-commit Checks

Before every commit, run all CI checks locally:

```bash
pnpm check
```

It runs the type check, lint, format check and unit tests at the same time. When you change a component, also run `pnpm test:storybook`. It opens every story in Chromium and fails on accessibility problems.

If any step fails, fix it before committing.

Each pull request gets pictures of the first story of every component, in both themes, compared with `main`. The job "Screenshots" lists what looks different in its summary and keeps the pictures as an artifact. It does not fail, so read the list when a change touches styles. Give a story the tag `screenshot` to include it, or `no-screenshot` to leave it out. To compare by hand: `pnpm build-storybook`, then `pnpm screenshots take storybook-static shots/new` on each branch, and `pnpm screenshots compare shots/old shots/new shots/diff`.

When you add a component or change what a file imports, run `pnpm build && pnpm test:next`. It builds a Next.js app whose server page imports every path, and fails when a component that needs the browser lacks `"use client"`.

When you change `starter/` or something it uses, run `pnpm build && pnpm test:starter`. It creates an app from the packed library and tests it in a browser. If the browser is missing, run `pnpm exec playwright install chromium` in the created app.

## What belongs here

- General UI that any Yetric app could use, from the start.
- Parts of one product, such as a podcast card, only when two apps need them.
- This library is for new apps. It borrows ideas from Mantine but does not copy its API.

## Rules for components

- **React:** 19.2 or later. A component takes `ref` as a prop and passes it to its element. No `forwardRef`.
- **Browsers:** use features that are Baseline Widely available. Newer ones are fine when the component still works without them. No polyfills.
- **Styling:** see `docs/src/content/docs/getting-started/building-a-page.mdx`. Layout components take spacing names; buttons and fields take no layout props. Utilities must exist in our stylesheet, so apps never need Tailwind.
- **Form controls:** every one takes `label`, `helpText`, `error` and `required`, drawn by `Field`; `value`, `defaultValue` and `onChange(value)`; `name`, `id` and `disabled`; `className` for the outermost element and `controlClassName` for the control. A new control goes in the lists in `src/test/fields.test.tsx`, which check all of it.
- **Prop names:** `isLoading`, `onDismiss`, `onChange(value)`, `helpText`, `emptyText`, `maxValues`. `src/test/prop-names.test.ts` fails on the other spellings. A renamed prop keeps its old name for one minor version, marked `@deprecated`.
- **Text:** every fixed text goes in `src/lib/messages.tsx`, in English and Swedish.
- **Links:** use `AppLink`, so apps get their own router.
- **Imports:** a component that needs a large library stays out of `src/index.ts`, and the library is an optional peer that the app installs. `pnpm test:size` checks the first part. Form is at `@yetric/ui/form` and the chat parts at `@yetric/ui/ai`.
- **Tests:** every component file has a unit test and a story beside it, with its name: `Banner.test.tsx` and `Banner.stories.tsx`. `src/test/every-component.test.ts` fails without them.
- **Stability:** a component is stable unless the comment above it has `@beta` and the reason.
- **Reference:** `scripts/reference.mjs` reads each component's comment, props, defaults and first short story, and writes `dist/llms.txt` and the docs page "Every component". So every component has a comment that says what it is for, and props have comments where the name is not enough. `src/test/reference.test.ts` checks it.
- **Starter app:** few dependencies: Vite, React, a small router and this library. No Next.js.
- **Colors:** `src/styles/tokens.test.ts` keeps text at 4.5:1 or better in both themes.
- **CSS:** `src/styles/layout.css` is generated. Change `src/lib/style-properties.ts` and run `node scripts/layout-css.mjs`.

## Release Process

Releases are automated with release-please:

1. Merge a feature branch PR into `main` via squash merge (PR title must be a conventional commit). Only release-worthy types such as `feat:` and `fix:` lead to a release; `ci:` and `chore:` don't.
2. release-please opens or updates a CHANGELOG + version bump PR on `main`
3. Merge that PR → release-please creates the `vX.Y.Z` git tag and GitHub Release
4. The GitHub Release triggers `publish.yml` → npm publish to `@yetric/ui`

### Version bumping rules (pre-1.0)

Both `feat:` and `fix:` bump the **patch** version while major is 0. Breaking changes (`feat!:`) bump minor.

### Credentials

- `RELEASE_PLEASE_TOKEN` (repository secret): fine-grained GitHub token for this repo with read and write access to Contents and Pull requests. Don't replace it with `GITHUB_TOKEN`: events created by that token don't trigger CI or `publish.yml`. Renew it before it expires.
- npm: `publish.yml` uses [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token. The trusted publisher on npmjs.com is tied to the filename `publish.yml`; renaming the file breaks publishing.

### Manual release (fallback)

Only if release-please is broken:

1. Update the version in `package.json`, `.release-please-manifest.json`, and `CHANGELOG.md` on `main`
2. Commit as `chore(main): release X.Y.Z`
3. `git tag vX.Y.Z && git push origin vX.Y.Z`
4. `gh release create vX.Y.Z --title "vX.Y.Z" --notes "..."`, which triggers `publish.yml`

# Agent Guidelines

## Pre-commit Checks

Before every commit, run all CI checks locally:

```bash
npx tsc --noEmit && npm run lint && npm run format:check && npx vitest run --project unit
```

If any step fails, fix it before committing.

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

1. Update the version in `package.json` and `package-lock.json`, `.release-please-manifest.json`, and `CHANGELOG.md` on `main`
2. Commit as `chore(main): release X.Y.Z`
3. `git tag vX.Y.Z && git push origin vX.Y.Z`
4. `gh release create vX.Y.Z --title "vX.Y.Z" --notes "..."`, which triggers `publish.yml`

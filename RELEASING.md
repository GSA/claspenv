# Release Management

Each `claspenv` release involves a Git tag, GitHub release, and npm package tied to a single commit. Releases use a version number that follows semantic versioning. In the workflow below, any instance of `<version>` is a placeholder that should be replaced with a value like `0.1.0` or `3.2.1` for an actual release.

## Workflow

To publish a new version of `claspenv`, take the following steps:

1. Update `main` and create a release branch named `release/<version>`.
2. Add a `## [<version>] (YYYY-MM-DD)` section to `CHANGELOG.md`, grouping items under Features, Changes, Fixes, or Development as needed, and add reference links to the footer.
3. Bump the version: `npm version <version> --no-git-tag-version`
4. Update `src/version.ts` to use the next version.
5. Commit all updated files with the message "Release `<version>`".
6. Push to GitHub and open a PR against `main` with a title of "Release `<version>`" and a Release tag.
7. Wait for all CI checks to pass.
8. Merge the PR.
9. Wait for all CI checks to pass on `main`.
10. Pull the latest from `main` and tag the HEAD commit: `git tag v<version>`
11. Push the release tag: `git push origin v<version>`
12. [Create a GitHub Release](https://github.com/GSA/claspenv/releases/new) from the version tag (`v<version>`), using the tag as the title and the text from `CHANGELOG.md` as the release notes.
13. [Approve the Release workflow](https://github.com/GSA/claspenv/actions/workflows/release.yml) and wait for it to complete, which will create a staged `claspenv-cli` package in npm.
14. Approve the staged package [on npm](https://www.npmjs.com/).

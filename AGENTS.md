# Working on claspenv

claspenv is a TypeScript CLI for managing Google Apps Script project environments with Clasp. Source and colocated tests live in `src/`.

## Tooling

- Use npm and keep `package-lock.json` in sync with dependency changes. Prefer Node built-ins for small utilities.
- Use Node 26 for development, as specified in `.node-version`. The package currently declares Node `>=22.0.0` as its runtime minimum.
- Use `npm run format` to format and organize imports with Biome, `npm run lint` to check with Biome, and `npm run check` to type-check without emitting files.
- Use `npm run build` to clean and compile into `dist/` with `tsconfig.build.json`. The build excludes tests and test helpers. The npm executable points to `dist/cli.js`, and `prepublishOnly` runs the build.

## TypeScript conventions

- Use ESM and include the `.ts` extension on relative TypeScript imports and exports. The compiler rewrites those extensions for the JavaScript build.
- Mark type-only imports with `type`. Use erasable TypeScript syntax so Node can run the source tests directly.
- Follow Biome's formatting with two-space indentation and single quotes. Prefer `const`, strict equality, and descriptive names.
- Prefer named function declarations at module scope and arrow functions for callbacks. Specify return types for production functions and let TypeScript infer test callback return types.
- Use PascalCase for classes and types, camelCase for variables and functions, and UPPER_CASE for named constants. Use prefixes such as `is`, `has`, and `should` for boolean variables.

## Testing

- Run `npm test` to execute colocated `*.test.ts` files with Node's native test runner. Import `assert`, `describe`, and `it` from `src/tests.ts` using the appropriate relative path.
- Use `useTempDir` or `useTempFile` for filesystem fixtures. Pass the temporary root to `buildContext({ cwd: root })` when a test needs a project context.
- Use `testCommand` from `src/tests/commands.ts` for CLI commands. Each case runs in a temporary working directory and receives `cwd` and a project `Context`. Use `withEnvironments` for scoped commands and inject a stub `Prompt` through the command factory when testing interactive commands.
- Use `mockClasp({ command: source }, callback)` for Clasp invocations. Supply a separate JavaScript fixture for each command the test expects. Await or return the helper's promise and keep calls serial within a test process because the resolver hook is process-wide.
- Keep command tests serial within a test process because they change the working directory.
- Cover meaningful success and failure cases, including cleanup or restoration when an operation changes files temporarily.

## CI and release

- The Verify workflow runs build, type checking, version consistency, and lint on Node 26. It runs the unit tests and Clasp smoke test on Node 22, 24, and 26.
- Update `package.json`, `package-lock.json`, and `VERSION` in `src/version.ts` together when changing the package version. Run `npm run check:version` to verify the manifest and CLI versions match.
- `npm run test:clasp` builds and packs the CLI, installs it with a pinned Clasp version in a temporary consumer project, and checks both installed versions with `claspenv versions --json`.
- Clasp is an optional npm peer in the `^3.2.0` range. Commands that invoke it resolve the consumer project's installed `@google/clasp` package. When changing Clasp compatibility, review the peer range, the version in `src/clasp/meta.ts`, and the smoke test pin together.

# Working on claspenv

claspenv is a TypeScript CLI for managing Google Apps Script project environments with Clasp. Source and colocated tests live in `src/`.

## Tooling

- Use npm and keep `package-lock.json` in sync with dependency changes. Prefer Node built-ins for small utilities.
- Use Node 26 for development, as specified in `.node-version`. The package currently declares Node `>=22.0.0` as its runtime minimum.
- Use `npm run format` to format and organize imports with Biome, `npm run lint` to check with Biome, and `npm run check` to type-check without emitting files.
- Use `npm run build` to compile with TypeScript into `dist/`. The `prepublishOnly` script runs the build.

## TypeScript conventions

- Use ESM and include the `.ts` extension on relative TypeScript imports and exports. The compiler rewrites those extensions for the JavaScript build.
- Mark type-only imports with `type`. Use erasable TypeScript syntax so Node can run the source tests directly.
- Follow Biome's formatting with two-space indentation and single quotes. Prefer `const`, strict equality, and descriptive names.
- Prefer named function declarations at module scope and arrow functions for callbacks. Specify return types for production functions and let TypeScript infer test callback return types.
- Use PascalCase for classes and types, camelCase for variables and functions, and UPPER_CASE for named constants. Use prefixes such as `is`, `has`, and `should` for boolean variables.

## Testing

- Run `npm test` to execute colocated `*.test.ts` files with Node's native test runner. Import `assert`, `describe`, and `it` from `src/tests.ts` using the appropriate relative path.
- Use `useTempDir` or `useTempFile` for filesystem fixtures. Pass the temporary root to `buildContext({ cwd: root })` when a test needs a project context.
- Use `mockClasp({ command: source }, callback)` for Clasp invocations. Supply a separate JavaScript fixture for each command the test expects. Await or return the helper's promise and keep calls serial within a test process because the resolver hook is process-wide.
- Cover meaningful success and failure cases, including cleanup or restoration when an operation changes files temporarily.

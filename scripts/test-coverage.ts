import { spawnSync } from 'node:child_process';

const tests = 'src/**/*.test.ts';

const args = [
  '--test',
  '--experimental-test-coverage',
  ...[tests, 'src/tests.ts', 'src/tests/**'].map(
    (l) => `--test-coverage-exclude=${l}`,
  ),
  ...['branches', 'lines', 'functions'].map((s) => `--test-coverage-${s}=100`),
  tests,
];

const result = spawnSync(process.execPath, args, { stdio: 'inherit' });

if (result.error) {
  throw result.error;
}

process.exitCode = result.status ?? 1;

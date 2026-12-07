import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE } from '../src/clasp/meta.ts';
import { FILES } from '../src/paths.ts';

// The published @google/clasp versions to test
const CLASP_VERSIONS = ['3.2.0', '3.3.0', '3.4.0', '3.4.1'];

const { npm_execpath: npmPath = '' } = process.env;
assert(npmPath, 'This file must be executed via `npm run`');

/**
 * The execution context for a test
 */
type Context = {
  cwd: string;
  scriptID: string;
};

/**
 * Get the script ID for the test GAS project
 */
function getTestScriptID(from = 'CLASPENV_TEST_SCRIPT_ID'): string {
  const id = process.env[from]?.trim();
  assert(id, `Set ${from} to the fixture project's script ID`);

  return id;
}

/**
 * Run an npm command
 */
function npm(
  cwd: string,
  args: string[],
  { capture = false }: { capture?: boolean } = {},
): string {
  console.log(`\n>> Run: npm ${args.join(' ')}\n`);

  const output = execFileSync(process.execPath, [npmPath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'inherit'] : 'inherit',
  });

  return output?.trim() ?? '';
}

/**
 * Run a locally installed command through npm
 */
function exec(
  context: Context,
  args: string[],
  options?: { capture?: boolean },
): string {
  return npm(context.cwd, ['exec', '--no', '--', ...args], options);
}

/**
 * Verify that an active deployment is present after an action
 */
function checkActiveDeployment(context: Context, after: string): void {
  try {
    const id = exec(context, ['claspenv', 'open', 'local', '--dry-run'], {
      capture: true,
    });
    assert(id.trim(), `invalid deployment ID: ${id}`);
  } catch (error) {
    console.error(`No active deployment found after ${after}`);
    throw error;
  }
}

/**
 * Check integration between a clasp version and the current claspenv version
 */
function checkClaspIntegration(
  context: Context,
  claspenvTarball: string,
  version: string,
): void {
  const { cwd, scriptID } = context;
  npm(cwd, ['init', '--yes']);

  npm(cwd, [
    'install',
    '--save-dev',
    '--save-exact',
    '--min-release-age=7',
    '--min-release-age-exclude=larkspur',
    claspenvTarball,
    `${PACKAGE}@${version}`,
  ]);

  assert.equal(
    exec(context, ['clasp', '--version'], { capture: true }),
    version,
    'incorrect clasp version',
  );

  exec(context, ['clasp', 'clone-script', scriptID]);

  checkClaspenv(context, version);
}

/**
 * Check claspenv commands on the fixture project
 */
function checkClaspenv(context: Context, claspVersion: string): void {
  const { cwd, scriptID } = context;
  exec(context, ['claspenv', 'init-local', '--script-id', scriptID]);

  writeFileSync(join(cwd, FILES.claspenvConfig), '{}\n');

  writeFileSync(
    join(cwd, '.claspignore'),
    '**/**\n!appsscript.json\n!Code.gs\n',
  );

  writeFileSync(
    join(cwd, 'Code.gs'),
    `function hello() { return 'Clasp v${claspVersion}'; }\n`,
  );

  exec(context, ['claspenv', 'deploy', 'local', '--push-before']);
  checkActiveDeployment(context, 'the initial deployment');

  exec(context, ['claspenv', 'deploy', 'local']);
  checkActiveDeployment(context, 'the second deployment');
}

/**
 * A clasp compatibility report
 */
type CompatibilityReport = {
  clasp: string;
  compatible: boolean;
};

/**
 * Check integration with all supported clasp versions
 */
function checkClaspVersions(
  root: string,
  workspace: string,
  scriptID: string,
): CompatibilityReport[] {
  npm(root, ['run', 'build']);

  const [{ filename }] = JSON.parse(
    npm(root, ['pack', '--json', '--pack-destination', workspace], {
      capture: true,
    }),
  );

  const tarball = join(workspace, filename);
  const reports: CompatibilityReport[] = [];

  for (const version of CLASP_VERSIONS) {
    const report: CompatibilityReport = {
      clasp: version,
      compatible: true,
    };

    try {
      const context: Context = {
        cwd: mkdtempSync(join(workspace, 'consumer-')),
        scriptID,
      };

      checkClaspIntegration(context, tarball, version);
    } catch (error) {
      console.error(`===\nClasp ${version} failed\n===\n`, error);

      report.compatible = false;
      process.exitCode = 1;
    }

    console.log(
      `\n===\nClasp v${version}: ${report.compatible ? 'pass' : 'fail'}\n===\n`,
    );

    reports.push(report);
  }

  return reports;
}

const workspace = mkdtempSync(join(tmpdir(), 'claspenv-compatibility-'));
let reports: CompatibilityReport[] = [];

try {
  reports = checkClaspVersions(
    fileURLToPath(new URL('../', import.meta.url)),
    workspace,
    getTestScriptID(),
  );
} finally {
  rmSync(workspace, { recursive: true, force: true });
}

for (const report of reports) {
  console.log(`clasp@${report.clasp}: ${report.compatible ? 'pass' : 'fail'}`);
}

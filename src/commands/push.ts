import { runClasp } from '../clasp/cli.ts';
import { type Prompt, promptUser } from '../ui.ts';
import { actionRejected, C, scopeCommands } from './shared.ts';

/**
 * Create a push command
 */
export function createPush(prompt: Prompt) {
  return scopeCommands('Push code', (env, run) =>
    C(`Push code to ${env}`, async () => {
      if (await actionRejected(prompt, env, 'push')) {
        return;
      }

      console.log();
      run(() => runClasp('push'));
    }),
  );
}

export default createPush(promptUser);

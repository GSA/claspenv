import { runClasp } from '../clasp/cli.ts';
import { type Prompt, promptUser, userRejected } from '../ui.ts';
import { C, scopeCommands } from './shared.ts';

/**
 * Create a push command with a given prompt
 */
export function createPush(prompt: Prompt): ReturnType<typeof scopeCommands> {
  return scopeCommands('Push code', (env, run) =>
    C(`Push code to ${env}`, async () => {
      if (
        await userRejected(prompt, `Are you sure you want to push to ${env}?`)
      ) {
        return;
      }

      console.log();
      run(() => runClasp('push'));
    }),
  );
}

export default createPush(promptUser);

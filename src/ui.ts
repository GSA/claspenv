import { createInterface } from 'node:readline';

/**
 * A response to a prompt
 */
type PromptResponse = string | null;

/**
 * The shape for a prompt function
 */
export type Prompt = (question: string) => Promise<PromptResponse>;

/**
 * Prompt the user for input
 */
export const promptUser: Prompt = (question) => {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    let response: PromptResponse = null;

    rl.once('close', () => resolve(response));
    rl.once('SIGINT', () => rl.close());

    rl.question(`${question} `, (answer) => {
      response = answer;
      rl.close();
    });
  });
};

/**
 * Return whether a user rejected a confirmation prompt
 */
export async function userRejected(
  prompt: Prompt,
  question: string,
): Promise<boolean> {
  const response = await prompt(`${question} (y/N):`);
  return response === null || response.toLocaleLowerCase() !== 'y';
}

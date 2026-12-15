import { createInterface } from 'node:readline';

/**
 * A response to a prompt
 */
type PromptResponse = string | null;

/**
 * A function that returns a response to a question
 */
export type Prompt = (question: string) => Promise<PromptResponse>;

/**
 * Create a prompt for a given I/O pair
 */
export function createPrompt({
  input,
  output,
}: {
  input: NodeJS.ReadableStream;
  output: NodeJS.WritableStream;
}): Prompt {
  return (question) => {
    const rl = createInterface({ input, output });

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
}

export const promptUser = createPrompt({
  input: process.stdin,
  output: process.stdout,
});

/**
 * Report whether a user rejected a confirmation prompt
 */
export async function userRejected(
  prompt: Prompt,
  question: string,
): Promise<boolean> {
  const response = await prompt(`${question} (y/N):`);
  return response === null || response.toLocaleLowerCase() !== 'y';
}

import { createInterface } from 'node:readline';

/**
 * The shape for a prompt function
 */
export type Prompt = (question: string) => Promise<string>;

/**
 * Prompt the user for input
 */
export const promptUser: Prompt = (question) => {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(`${question} `, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
};

import readline from "node:readline";

// Create an interface for input and output
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

export const askQuestion = (question = null) => {
  const prompt =
    question ??
    (process.env.SSH_ALIAS ?? process.env.SSH_HOST ?? "SSH-AI") + " :> ";

  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
};

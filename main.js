import { InMemoryRunner, isFinalResponse, stringifyContent } from "@google/adk";
import { loadEnvFile } from "node:process";

import { app } from "./agent.js";
import { sshConnect } from "./tools/ssh.js";
import { askQuestion } from "./console.js";

import { setLogLevel, LogLevel } from "@google/adk";
loadEnvFile(".env");

setLogLevel(LogLevel.ERROR);

const runner = new InMemoryRunner({ app });

// Main async function
const main = async () => {
  // Get user input using await
  //
  let query = "";

  let context = "";

  do {
    query = await askQuestion();

    try {
      for await (const event of runner.runEphemeral({
        userId: "user",
        newMessage: {
          role: "user",
          parts: [
            {
              text:
                context === ""
                  ? query
                  : `
        # SERVER CONTEXT

        Previous SSH commands and their outputs:
        ${context}

        # USER REQUEST

        ${query}
                  `,
            },
          ],
        },
      })) {
        if (isFinalResponse(event) && event.content) {
          const response = stringifyContent(event);

          console.log(`Response: ${response}`);

          context += response + "\n";

          var cmdList = JSON.parse(response);

          let yn = "n";

          if (typeof cmdList == "object") {
            for (const cmd of cmdList) {
              console.log(`Prepating to run : \`${cmd}\``);

              context += `Prepating to run : \`${cmd}\`\n`;

              if (!(yn === "a" || yn === "all")) {
                yn = await askQuestion("Run this command ? ((a)ll/y/N/(q)uit ");
                yn = yn.toLowerCase();

                if (yn === "n" || yn.toLowerCase() === "no") {
                  context += "(user input) Run this command ? no\n";
                  context += `[+] Skipping \`${cmd}\`\n`;

                  console.log(`[+] Skipping \`${cmd}\``);
                  continue;
                }

                if (yn === "q" || yn === "quit") {
                  context += "(user input) quit\n";
                  context += "[+] Aborting\n";

                  console.log("[+] Aborting");

                  break;
                }
              }

              context += `(user input) Run this command ? ${yn}\n`;

              console.log(`Running : \`${cmd}\``);

              context += `Running : \`${cmd}\`\n`;

              sshConnect(cmd)
                .then(({ command, success, exitCode, stdout, stderr }) => {
                  context += `
                  Command: ${command}
                  Success: ${success}
                  Exit code: ${exitCode}
                  Output: ${stdout}
                  Errors: ${stderr}
                  `;

                  console.log(stdout);
                })
                .catch((err) => {
                  context += `
                  Error: ${err}
                  `;

                  console.error(err);
                });
            }
          } else {
            console.error(cmdList);
          }
        }
      }
    } catch (e) {
      console.error(`An error occurred during agent execution: ${e}`);
    }
  } while (query !== "\\q");

  // Close the readline interface
  rl.close();
};

// Call the main async function
main();

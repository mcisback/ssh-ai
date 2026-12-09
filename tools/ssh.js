import { Client } from "ssh2";
import { readFileSync } from "node:fs";

import z from "zod";

import { FunctionTool } from "@google/adk";

export const sshConnect = (command) => {
  return new Promise((resolve, reject) => {
    const conn = new Client();

    let stdout = "";
    let stderr = "";

    const timeout = setTimeout(() => {
      conn.destroy();
      reject(new Error("SSH operation timed out"));
    }, 30000);

    const fail = (error) => {
      clearTimeout(timeout);
      conn.destroy();
      reject(error);
    };

    conn.on("ready", () => {
      conn.exec(command, (err, stream) => {
        if (err) return fail(err);

        stream.on("data", (data) => {
          stdout += data.toString();
        });

        stream.stderr.on("data", (data) => {
          stderr += data.toString();
        });

        stream.on("error", fail);

        stream.on("close", (code) => {
          clearTimeout(timeout);
          conn.end();

          resolve({
            command,
            success: code === 0,
            exitCode: code,
            stdout: stdout.trim(),
            stderr: stderr.trim(),
          });
        });
      });
    });

    conn.on("error", fail);

    try {
      conn.connect({
        host: process.env.SSH_HOST,
        port: Number(process.env.SSH_PORT || 22),
        username: process.env.SSH_USERNAME,
        // privateKey: readFileSync(process.env.SSH_PRIVATE_KEY),
        password: process.env.SSH_PASSWORD,
        hostHash: "sha256",
        hostVerifier: (hash) => {
          // console.log("Received fingerprint:", hash);
          // console.log(
          //   "Expected fingerprint:",
          //   process.env.SSH_HOST_FINGERPRINT,
          // );

          return hash === process.env.SSH_HOST_FINGERPRINT;
        },
        readyTimeout: 10000,
      });
    } catch (error) {
      fail(error);
    }
  });
};

// NOTE: The read-only parts are necessary ?

export const sshTool = new FunctionTool({
  name: "ssh_connect",

  description: `
    Connect to the remote Linux server and execute a shell
    command to inspect its current state.

    Use this tool to explore directories, inspect files,
    Docker containers, Git repositories, running processes,
    logs, services, ports and system configurations.

    Only execute read-only inspection commands.
    Do not execute commands that modify the server.

    You can call this tool multiple times to gather context
    before generating the final deployment commands.

    Each invocation creates a new SSH connection.
    The working directory is not preserved between calls.
  `,

  parameters: z.object({
    command: z
      .string()
      .min(1)
      .describe("The shell command to execute on the remote server"),
  }),

  execute: async ({ command }) => {
    try {
      console.log(`[SSH] Executing: ${command}`);

      return await sshConnect(command);
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

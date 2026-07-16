import { tool } from "ai";
import { z } from "zod";

const MAX_OUTPUT = 20_000;
const DEFAULT_TIMEOUT = 30_000;

export function createBashTool(cwd: string) {
  return tool({
    description:
      "Execute a shell command in the project directory. Use this for running tests, builds, git operations, package installs, and any other shell commands.",

    inputSchema: z.object({
      command: z.string().describe("The shell command to execute"),
      timeout: z
        .number()
        .describe("Timeout in milliseconds")
        .default(DEFAULT_TIMEOUT),
    }),

    execute: async ({ command, timeout }) => {
      try {
        const proc = Bun.spawn(["bash", "-c", command], {
          cwd,
          stdout: "pipe",
          stderr: "pipe",
          env: {
            ...process.env,
            TERM: "dumb",
          },
        });

        let timedOut = false;

        const timer = setTimeout(() => {
          timedOut = true;

          // Try graceful shutdown first
          proc.kill("SIGTERM");

          // Force kill after 1 second if still running
          setTimeout(() => {
            if (proc.exitCode === null) {
              proc.kill("SIGKILL");
            }
          }, 1000);
        }, timeout);

        const [stdout, stderr] = await Promise.all([
          new Response(proc.stdout).text(),
          new Response(proc.stderr).text(),
        ]);

        const exitCode = await proc.exited;

        clearTimeout(timer);

        const truncate = (text: string) =>
          text.length > MAX_OUTPUT
            ? `${text.slice(
                0,
                MAX_OUTPUT,
              )}\n... (truncated, ${text.length} total characters)`
            : text;

        return {
          success: exitCode === 0 && !timedOut,
          stdout: truncate(stdout),
          stderr: truncate(stderr),
          exitCode,
          timedOut,
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);

        return {
          success: false,
          error: `Failed to execute command: ${message}`,
        };
      }
    },
  });
}
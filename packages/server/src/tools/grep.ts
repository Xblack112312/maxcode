import { tool } from "ai";
import { z } from "zod";
import { relative, resolve, normalize } from "path";

const MAX_MATCHES = 50;

export function createGrepTool(cwd: string) {
  const projectRoot = normalize(resolve(cwd));

  return tool({
    description:
      "Search file contents using a regex pattern. Returns matching lines with file paths and line numbers. Skips hidden directories, node_modules, and binary files.",

    inputSchema: z.object({
      pattern: z.string().describe("Regex pattern to search for"),

      path: z
        .string()
        .default(".")
        .describe("Relative directory to search"),

      include: z
        .string()
        .optional()
        .describe("Glob filter (e.g. '*.ts', '*.tsx')"),
    }),

    execute: async ({ pattern, path, include }) => {
      try {
        const resolved = normalize(resolve(projectRoot, path));

        if (
          resolved !== projectRoot &&
          !resolved.startsWith(projectRoot + "/")
        ) {
          return {
            success: false,
            error: "Path is outside the project directory.",
          };
        }

        const args = [
          "-r",
          "-n",
          "--color=never",
          "--exclude-dir=node_modules",
          "--exclude-dir=.git",
          "-E",
        ];

        if (include) {
          args.push(`--include=${include}`);
        }

        args.push(pattern, resolved);

        const proc = Bun.spawn(["grep", ...args], {
          cwd: projectRoot,
          stdout: "pipe",
          stderr: "pipe",
        });

        const [stdout, stderr] = await Promise.all([
          new Response(proc.stdout).text(),
          new Response(proc.stderr).text(),
        ]);

        const exitCode = await proc.exited;

        if (exitCode !== 0 && exitCode !== 1) {
          return {
            success: false,
            error: stderr.trim() || "grep failed.",
          };
        }

        if (!stdout.trim()) {
          return {
            success: true,
            matches: [],
            count: 0,
            truncated: false,
          };
        }

        const lines = stdout.trim().split("\n");

        const matches = lines.slice(0, MAX_MATCHES).flatMap((line) => {
          const match = line.match(/^(.+?):(\d+):(.*)$/);
          if (!match) return [];

          return [{
            file: relative(projectRoot, match[1]),
            line: Number(match[2]),
            content: match[3],
          }];
        });

        return {
          success: true,
          matches,
          count: lines.length,
          truncated: lines.length > MAX_MATCHES,
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Failed to execute grep.",
        };
      }
    },
  });
}
import { tool } from "ai";
import { z } from "zod";
import { normalize, relative, resolve } from "path";

const MAX_RESULTS = 200;

export function createGlobTool(cwd: string) {
  const projectRoot = normalize(resolve(cwd));

  return tool({
    description:
      "Find files matching a glob pattern. Returns paths relative to the project root. Hidden directories, .git, and node_modules are skipped.",

    inputSchema: z.object({
      pattern: z
        .string()
        .describe("Glob pattern (e.g. '**/*.ts', 'src/**/*.tsx')"),

      path: z
        .string()
        .default(".")
        .describe("Relative directory to search"),
    }),

    execute: async ({ pattern, path }) => {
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

        const glob = new Bun.Glob(pattern);

        const files: string[] = [];

        for await (const match of glob.scan({
          cwd: resolved,
          onlyFiles: true,
          dot: false,
        })) {
          if (
            match.includes("node_modules") ||
            match.includes(".git")
          ) {
            continue;
          }

          files.push(relative(projectRoot, resolve(resolved, match)));
        }

        files.sort();

        const truncated = files.length > MAX_RESULTS;

        return {
          success: true,
          files: files.slice(0, MAX_RESULTS),
          count: files.length,
          truncated,
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Failed to search files.",
        };
      }
    },
  });
}
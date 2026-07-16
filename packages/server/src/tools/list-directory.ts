import { resolve, relative, normalize } from "path";
import { readdir } from "fs/promises";
import { tool } from "ai";
import { z } from "zod";

export function createListDirectoryTool(cwd: string) {
  const projectRoot = normalize(resolve(cwd));

  return tool({
    description:
      "List files and directories inside a project directory. Hidden directories and node_modules are skipped.",

    inputSchema: z.object({
      path: z
        .string()
        .default(".")
        .describe("Relative directory to list"),
    }),

    execute: async ({ path }) => {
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

        const entries = await readdir(resolved, {
          withFileTypes: true,
        });

        const results = entries
          .filter(
            (entry) =>
              !entry.name.startsWith(".") &&
              entry.name !== "node_modules",
          )
          .map((entry) => ({
            name: entry.name,
            type: entry.isDirectory()
              ? ("directory" as const)
              : ("file" as const),
          }))
          .sort((a, b) => {
            if (a.type !== b.type) {
              return a.type === "directory" ? -1 : 1;
            }

            return a.name.localeCompare(b.name);
          });

        return {
          success: true,
          path: relative(projectRoot, resolved) || ".",
          count: results.length,
          entries: results,
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Failed to list directory.",
        };
      }
    },
  });
}
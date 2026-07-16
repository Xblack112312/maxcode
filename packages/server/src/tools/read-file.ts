import { resolve, relative, sep } from "node:path";
import { readFile } from "node:fs/promises";
import { tool } from "ai";
import { z } from "zod";

const MAX_FILE_SIZE = 10_000;

export function createReadFileTool(cwd: string) {
  const projectRoot = resolve(cwd);

  return tool({
    description:
      "Read a UTF-8 text file from the current project. Path must be relative.",

    inputSchema: z.object({
      path: z.string(),
    }),

    execute: async ({ path }) => {
      const resolved = resolve(projectRoot, path);
      const rel = relative(projectRoot, resolved);

      if (
        rel.startsWith("..") ||
        rel.startsWith(sep) ||
        rel === ""
      ) {
        return {
          success: false,
          error: "Invalid path.",
        };
      }

      try {
        const file = Bun.file(resolved);

        const stat = await file.stat();

        if (stat.isDirectory()) {
          return {
            success: false,
            error: "Path is a directory.",
          };
        }

        const content = await readFile(resolved, "utf8");

        const truncated = content.length > MAX_FILE_SIZE;

        return {
          success: true,
          path: rel,
          content: truncated
            ? `${content.slice(
                0,
                MAX_FILE_SIZE,
              )}\n\n... (file truncated)`
            : content,
          truncated,
          totalLength: content.length,
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Failed to read file.",
        };
      }
    },
  });
}
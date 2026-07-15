import { resolve, relative, sep } from "node:path";
import { readFile } from "node:fs/promises";
import { tool } from "ai";
import { z } from "zod";

const MAX_FILE_SIZE = 10_000;

export function createReadFileTool(cwd: string) {
  return tool({
    description:
      "Read a UTF-8 text file from the current project. Path must be relative.",

    inputSchema: z.object({
      path: z.string(),
    }),

    execute: async ({ path }) => {
      const resolved = resolve(cwd, path);
      const rel = relative(cwd, resolved);

      if (
        rel.startsWith("..") ||
        rel.startsWith(sep) ||
        rel === ""
      ) {
        return {
          error: "Invalid path",
        };
      }

      try {
        const content = await readFile(resolved, "utf8");

        return {
          content:
            content.length > MAX_FILE_SIZE
              ? content.slice(0, MAX_FILE_SIZE)
              : content,
          truncated: content.length > MAX_FILE_SIZE,
          totalLength: content.length,
        };
      } catch (e) {
        return {
          error: e instanceof Error ? e.message : String(e),
        };
      }
    },
  });
}
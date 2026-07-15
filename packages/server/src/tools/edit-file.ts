import { resolve, relative } from "path";
import { readFile, writeFile } from "fs/promises";
import { tool } from "ai";
import { z } from "zod";

export function createEditFilteTool(cwd: string) {
  return tool({
    description:
      "Make a targeted edit to a file by replacing an exact string match. the oldString must appear exactly once in the file (for safety). use this for surgical edits instead of rewriting entire files.",
    inputSchema: z.object({
      path: z.string().describe("Relative path to the file to edit"),
      oldString: z
        .string()
        .describe(
          "the exact text to find and replace (must be unique in the file)",
        ),
      newString: z.string().describe("the text to replace it with"),
    }),
    execute: async ({ path, oldString, newString }) => {
      const resolved = resolve(cwd, path);

      if (!resolved.startsWith(cwd)) {
        return { error: "Path is outside the project directory" };
      }

      try {
        const content = await readFile(resolved, "utf-8");

        const occurrences = content.split(oldString).length - 1;

        if (occurrences === 0) {
            return { error: "OldString not found in the file" }
        };

        if (occurrences > 1) {
            return {
                error: `OldString is ambiguous - found ${occurrences} matches. provide more surrounding context to make it unique.`
            }
        }

        const updated = content.replace(oldString, newString);

        await writeFile(resolved, updated, "utf-8");

        return {
            success: true as const,
            path: relative(cwd, resolved),
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return { error: `Failed to edit file: ${message}` };
      }
    },
  });
}

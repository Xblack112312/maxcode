import { resolve, relative, normalize } from "path";
import { readFile, writeFile } from "fs/promises";
import { tool } from "ai";
import { z } from "zod";

export function createEditFileTool(cwd: string) {
  const projectRoot = normalize(resolve(cwd));

  return tool({
    description:
      "Make a targeted edit to a file by replacing one exact string. The oldString must appear exactly once in the file for safety.",

    inputSchema: z.object({
      path: z.string().describe("Relative path to the file to edit"),
      oldString: z
        .string()
        .describe(
          "The exact text to find. It must appear exactly once in the file.",
        ),
      newString: z
        .string()
        .describe("The replacement text"),
    }),

    execute: async ({ path, oldString, newString }) => {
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

        const content = await readFile(resolved, "utf8");

        let occurrences = 0;
        let index = 0;

        while ((index = content.indexOf(oldString, index)) !== -1) {
          occurrences++;
          index += oldString.length;
        }

        if (occurrences === 0) {
          return {
            success: false,
            error: "oldString was not found in the file.",
          };
        }

        if (occurrences > 1) {
          return {
            success: false,
            error: `oldString is ambiguous. Found ${occurrences} matches. Provide more surrounding context.`,
          };
        }

        const updated = content.replace(oldString, newString);

        await writeFile(resolved, updated, "utf8");

        return {
          success: true,
          path: relative(projectRoot, resolved),
          bytesChanged: Buffer.byteLength(updated) - Buffer.byteLength(content),
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Unknown error while editing the file.",
        };
      }
    },
  });
}
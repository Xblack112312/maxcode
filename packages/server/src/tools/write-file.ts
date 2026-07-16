import { resolve, relative, dirname, normalize } from "path";
import { writeFile, mkdir, access } from "fs/promises";
import { tool } from "ai";
import { z } from "zod";

export function createWriteFileTool(cwd: string) {
  const projectRoot = normalize(resolve(cwd));

  return tool({
    description:
      "Create or overwrite a UTF-8 text file inside the project. Parent directories are created automatically.",

    inputSchema: z.object({
      path: z.string().describe("Relative path to the file"),
      content: z.string().describe("The complete file contents"),
    }),

    execute: async ({ path, content }) => {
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

        let existed = true;

        try {
          await access(resolved);
        } catch {
          existed = false;
        }

        await mkdir(dirname(resolved), {
          recursive: true,
        });

        await writeFile(resolved, content, "utf8");

        return {
          success: true,
          path: relative(projectRoot, resolved),
          created: !existed,
          bytesWritten: Buffer.byteLength(content, "utf8"),
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to write file.",
        };
      }
    },
  });
}

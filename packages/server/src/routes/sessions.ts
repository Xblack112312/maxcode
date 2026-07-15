import { Hono } from "hono";
// import { HTTPException } from "hono/http-exception";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import * as Sentry from "@sentry/hono/bun";
import { db, Role, Mode, Message, MessageStatus } from "@maxcode/database";
import { findSupportedChatModel } from "@maxcode/shared";
import type { AuthenticatedEnv } from "../middleware/require-auth";

type MockMessage = {
  id: string;
  role: string;
  content: string;
  mode: string;
  model: string;
  status: string;
  parts: null;
  duration: null;
  createdAt: string;
  sessionId: string;
};

type MockSession = {
  id: string;
  title: string;
  cwd: string | null;
  userId: string;
  createdAt: string;
  messages: MockMessage[];
};

const sessions: MockSession[] = [];
let nextId = 1;

const createSessionSchema = z.object({
  title: z.string(),
  cwd: z.string().optional(),
  initalMessage: z.object({
    role: z.enum(Role),
    content: z.string(),
    mode: z.enum(Mode),
    model: z
      .string()
      .refine((id) => !!findSupportedChatModel(id), "Unsupported model"),
  }),
});

const createSessionValidator = zValidator(
  "json",
  createSessionSchema,
  (result, c) => {
    if (result.success === false) {
      Sentry.logger.warn("Session Creation validation failed", {
        path: c.req.path,
        issues: result.error.issues.length,
      });

      return c.json({ error: "Invalid request body" }, 400);
    }
  },
);

const app = new Hono<AuthenticatedEnv>()
  .get("/", async (c) => {
    const userId = c.get("userId");

    const sessions = await db.session.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
    });

    return c.json(sessions);
  })
  .get("/:id", async (c) => {
    // await new Promise((r) => setTimeout(r, 5000));

    // throw new HTTPException(500, {
    //   message: "Mock error: session loading failed",
    // });

    const id = c.req.param("id");
    const userId = c.get("userId");

    const session = await db.session.findUnique({
      where: { id, userId },
      include: {
        messages: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!session) {
      Sentry.logger.warn("Session not found", {
        sessionId: id,
      });
      return c.json({ error: "Session not found" }, 404);
    }

    return c.json(session);
  })
  .post("/", createSessionValidator, async (c) => {
    // await new Promise((r) => setTimeout(r, 5000));

    // throw new HTTPException(500, {
    //   message: "Mock error: session loading failed",
    // });

    const { initalMessage, ...data } = c.req.valid("json");
    const userId = c.get("userId");

    const session = await db.session.create({
      data: {
        ...data,
        userId: userId,
        ...(initalMessage && {
          messages: {
            create: {
              role: initalMessage.role,
              content: initalMessage.content,
              mode: initalMessage.mode,
              model: initalMessage.model,
              status: MessageStatus.COMPLETE,
            },
          },
        }),
      },
      include: { messages: true },
    });

    return c.json(session, 201);
  });

export default app;

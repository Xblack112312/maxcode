import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

import sessions from "./routes/sessions";
import chat from "./routes/chat";
import * as Sentry from "@sentry/hono/bun";
import auth from "./routes/auth";
import { requireAuth } from "./middleware/require-auth";

const app = new Hono();

app.use(
  Sentry.sentry(app, {
    dsn: "https://3b63d48b60965cc550a67e2947c1e264@o4511716744888320.ingest.de.sentry.io/4511716748689488",
    tracesSampleRate: 1.0,
    enableLogs: true,
    sendDefaultPii: true,
    dataCollection: {
      // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
      // https://docs.sentry.io/platforms/javascript/guides/hono/configuration/options/#dataCollection
      // userInfo: false,
      // httpBodies: [],
    },
  }),
);

app.get("/debug-sentry", () => {
  // Send a log before throwing the error
  Sentry.logger.info("User triggered test error", {
    action: "test_error_endpoint",
  });
  // Send a test metric before throwing the error
  Sentry.metrics.count("test_counter", 1);
  throw new Error("My first Sentry error!");
});

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    Sentry.logger.warn("handled HTTP Error", {
      status: error.status,
      message: error.message || "Request Failed.",
      path: c.req.path,
      method: c.req.method,
    });

    return c.json(
      {
        error: error?.message || "Request Falied",
      },
      error.status,
    );
  }

  console.error("Unhandled server Error.", error);
  return c.json({ error: "Internal Server Error." }, 500);
});

app.use("/sessions/*", requireAuth);
app.use("/chat/*", requireAuth);

const routes = app
  .route("/sessions", sessions)
  .route("/", auth)
  .route("/chat", chat);

export type AppType = typeof routes;

export default { port: 3000, fetch: app.fetch, idleTimeout: 255 };

import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import sessions from "./routes/sessions";
import chat from "./routes/chat";
import auth from "./routes/auth";
import { requireAuth } from "./middleware/require-auth";

const app = new Hono();


app.onError((error, c) => {
  if (error instanceof HTTPException) {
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

export default app;
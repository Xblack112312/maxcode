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
        error: error.message || "Request Failed",
      },
      error.status,
    );
  }

  console.error("Unhandled server Error.", error);
  return c.json({ error: "Internal Server Error." }, 500);
});

app.use("/sessions/*", requireAuth);
app.use("/chat/*", requireAuth);

app.route("/sessions", sessions);
app.route("/", auth);
app.route("/chat", chat);

// Start the server
Bun.serve({
  port: Number(process.env.PORT) || 3000,
  fetch: app.fetch,
});

console.log(`🚀 Server running on port ${process.env.PORT || 3000}`);
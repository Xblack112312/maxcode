import { Hono } from "hono";

const app = new Hono();

app.get("/callback", (c) => {
  const code = c.req.query("code");
  const state = c.req.query("state");
  const error = c.req.query("error");
  const errorDescription = c.req.query("error_description");

  if (error) {
    return c.text(errorDescription ?? error, 400);
  }

  if (!code || !state) {
    return c.text("Missing authorization code or state.", 400);
  }

  try {
    const [encoded] = state.split(".");

    if (!encoded) {
      throw new Error("Missing state payload.");
    }

    const decoded = Buffer.from(encoded, "base64url").toString("utf8");
    const payload = JSON.parse(decoded);

    const port = payload.port;

    if (
      typeof port !== "number" ||
      !Number.isInteger(port) ||
      port < 1024 ||
      port > 65535
    ) {
      throw new Error("Invalid port.");
    }

    const url = new URL(`http://127.0.0.1:${port}/callback`);

    url.searchParams.set("code", code);
    url.searchParams.set("state", state);

    return c.redirect(url.toString());
  } catch {
    return c.text("Invalid authentication state.", 400);
  }
});

export default app;

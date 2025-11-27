import path from "path";
import { fileURLToPath } from "url";
import Fastify from "fastify";
import view from "@fastify/view";
import fastifyStatic from "@fastify/static";
import nunjucks from "nunjucks";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true });

await app.register(view, {
  engine: { nunjucks },
  root: path.join(__dirname, "views"),
  viewExt: "html",
});

await app.register(fastifyStatic, {
  root: path.join(__dirname, "static"),
  prefix: "/static/",
});

app.get("/health", async () => ({ status: "ok" }));

app.get("/", async (req, reply) => {
  return reply.view("home", {
    user: req.headers["x-auth-user"] as string,
    email: req.headers["x-auth-email"] || "not set",
    groups: req.headers["x-auth-groups"] || "none",
  });
});

app.get("/api/whoami", async (req) => ({
  user: req.headers["x-auth-user"] || null,
  email: req.headers["x-auth-email"] || null,
  groups: (req.headers["x-auth-groups"] as string)?.split(",").filter(Boolean) || [],
  timestamp: new Date().toISOString(),
}));

const port = parseInt(process.env.PORT || "8080", 10);
const host = process.env.HOST || "0.0.0.0";

await app.listen({ port, host });
console.log(`Server running on ${host}:${port}`);

import path from "path";
import { fileURLToPath } from "url";
import Fastify from "fastify";
import cookie from "@fastify/cookie";
import formbody from "@fastify/formbody";
import view from "@fastify/view";
import fastifyStatic from "@fastify/static";
import nunjucks from "nunjucks";
import { config } from "./config.js";
import { registerRoutes } from "./routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = Fastify({ logger: true });

await app.register(cookie);
await app.register(formbody);

await app.register(view, {
  engine: { nunjucks },
  root: path.join(__dirname, "views"),
  viewExt: "html",
});

await app.register(fastifyStatic, {
  root: path.join(__dirname, "static"),
  prefix: "/static/",
});

registerRoutes(app);

await app.listen({ port: config.port, host: config.host });
console.log(`Auth service running on ${config.host}:${config.port}`);

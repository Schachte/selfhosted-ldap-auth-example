import type { FastifyInstance } from "fastify";
import { healthHandler } from "./handlers/health.js";
import { verifyHandler } from "./handlers/verify.js";
import { loginPageHandler, loginSubmitHandler } from "./handlers/login.js";
import { logoutHandler } from "./handlers/logout.js";
import { registerPageHandler, registerSubmitHandler } from "./handlers/register.js";

export function registerRoutes(app: FastifyInstance) {
  app.get("/health", healthHandler);
  app.get("/verify", verifyHandler);
  app.get("/login", loginPageHandler);
  app.post("/login", loginSubmitHandler);
  app.get("/logout", logoutHandler);
  app.get("/register", registerPageHandler);
  app.post("/register", registerSubmitHandler);
}

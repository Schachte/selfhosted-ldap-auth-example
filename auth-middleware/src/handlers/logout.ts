import type { FastifyRequest, FastifyReply } from "fastify";
import { config } from "../config.js";

export async function logoutHandler(req: FastifyRequest, reply: FastifyReply) {
  const { redirect } = req.query as { redirect?: string };
  reply.clearCookie(config.cookieName, { path: "/", domain: config.cookieDomain });
  if (redirect) return reply.redirect(redirect);
  return reply.view("logout", { title: "Logged Out", basePath: config.basePath });
}

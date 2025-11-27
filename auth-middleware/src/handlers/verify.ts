import type { FastifyRequest, FastifyReply, FastifyInstance } from "fastify";
import { jwtVerify } from "jose";
import { config } from "../config.js";

export async function verifyHandler(this: FastifyInstance, req: FastifyRequest, reply: FastifyReply) {
  const token = req.cookies[config.cookieName];

  if (!token) {
    const uri = req.headers["x-forwarded-uri"] || "/";
    const host = req.headers["x-forwarded-host"] || req.headers.host || "";
    const proto = req.headers["x-forwarded-proto"] || "http";
    return reply.redirect(`${config.loginUrl}?redirect=${encodeURIComponent(`${proto}://${host}${uri}`)}`);
  }

  try {
    const { payload } = await jwtVerify(token, config.secret);
    reply.header("X-Auth-User", payload.sub as string);
    reply.header("X-Auth-Email", payload.email as string);
    reply.header("X-Auth-Groups", (payload.groups as string[])?.join(",") || "");
    return reply.status(200).send("OK");
  } catch (err) {
    this.log.warn({ err }, "JWT verification failed");
    return reply.redirect(config.loginUrl);
  }
}

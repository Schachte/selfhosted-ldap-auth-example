import type { FastifyRequest, FastifyReply } from "fastify";

export async function healthHandler(_req: FastifyRequest, reply: FastifyReply) {
  return reply.status(200).send({ status: "ok" });
}

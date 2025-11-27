import type { FastifyRequest, FastifyReply, FastifyInstance } from "fastify";
import { SignJWT, jwtVerify } from "jose";
import { Client } from "ldapts";
import { config } from "../config.js";

export async function loginPageHandler(req: FastifyRequest, reply: FastifyReply) {
  const { redirect } = req.query as { redirect?: string };
  const token = req.cookies[config.cookieName];

  if (token) {
    try {
      const { payload } = await jwtVerify(token, config.secret);
      if (redirect) return reply.redirect(redirect);
      return reply.view("logged-in", { title: "Logged In", basePath: config.basePath, username: payload.sub });
    } catch {}
  }

  return reply.view("login", { title: "Login", basePath: config.basePath, redirect, error: null });
}

export async function loginSubmitHandler(this: FastifyInstance, req: FastifyRequest, reply: FastifyReply) {
  const { username, password, redirect } = req.body as { username: string; password: string; redirect?: string };
  const client = new Client({ url: config.ldapUrl });
  const userDn = `uid=${username},ou=people,${config.ldapBaseDn}`;

  try {
    await client.bind(userDn, password);

    let email = `${username}@placeholder.local`;
    let groups: string[] = [];

    try {
      const { searchEntries } = await client.search(userDn, { scope: "base", attributes: ["mail"] });
      if (searchEntries[0]?.mail) email = searchEntries[0].mail as string;
    } catch {}

    try {
      const { searchEntries } = await client.search(`ou=groups,${config.ldapBaseDn}`, {
        filter: `(member=${userDn})`,
        attributes: ["cn"],
      });
      groups = searchEntries.map((e) => e.cn as string);
    } catch {}

    await client.unbind();

    const token = await new SignJWT({ sub: username, email, groups })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(config.tokenExpiry)
      .sign(config.secret);

    reply.setCookie(config.cookieName, token, {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: "lax",
      path: "/",
      domain: config.cookieDomain,
      maxAge: config.cookieMaxAge,
    });

    this.log.info({ username, groups }, "Login successful");
    if (redirect) return reply.redirect(redirect);
    return reply.view("logged-in", { title: "Logged In", basePath: config.basePath, username });
  } catch (err) {
    this.log.error({ err, username }, "Login failed");
    await client.unbind().catch(() => {});
    return reply.view("login", { title: "Login", basePath: config.basePath, redirect, error: "Invalid credentials" });
  }
}

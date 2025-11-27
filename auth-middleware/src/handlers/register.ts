import type { FastifyRequest, FastifyReply, FastifyInstance } from "fastify";
import { Client, Attribute, Change } from "ldapts";
import { config } from "../config.js";

const LLDAP_URL = process.env.LLDAP_URL || "http://lldap:17170";
const LLDAP_ADMIN_PASSWORD = process.env.LLDAP_ADMIN_PASSWORD || "adminpass";
const LDAP_ADMIN_DN = `uid=admin,ou=people,${config.ldapBaseDn}`;

async function createUser(userId: string, password: string, email?: string): Promise<void> {
  const authRes = await fetch(`${LLDAP_URL}/auth/simple/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: LLDAP_ADMIN_PASSWORD }),
  });
  if (!authRes.ok) throw new Error(`LLDAP auth failed: ${authRes.status}`);
  const { token } = (await authRes.json()) as { token: string };

  const userEmail = email?.trim() || `${userId}@placeholder.local`;
  const createRes = await fetch(`${LLDAP_URL}/api/graphql`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `mutation($user:CreateUserInput!){createUser(user:$user){id}}`,
      variables: { user: { id: userId, displayName: userId, email: userEmail } },
    }),
  });
  const result = (await createRes.json()) as { errors?: { message: string }[] };
  if (result.errors) throw new Error(result.errors[0]?.message || "Unknown error");

  const client = new Client({ url: config.ldapUrl });
  try {
    await client.bind(LDAP_ADMIN_DN, LLDAP_ADMIN_PASSWORD);
    await client.modify(`uid=${userId},ou=people,${config.ldapBaseDn}`, [
      new Change({ operation: "replace", modification: new Attribute({ type: "userPassword", values: [password] }) }),
    ]);
  } finally {
    await client.unbind();
  }
}

export async function registerPageHandler(_req: FastifyRequest, reply: FastifyReply) {
  return reply.view("register", { title: "Register", basePath: config.basePath, error: null, success: null });
}

export async function registerSubmitHandler(this: FastifyInstance, req: FastifyRequest, reply: FastifyReply) {
  const { username, email, password, confirmPassword } = req.body as {
    username: string;
    email?: string;
    password: string;
    confirmPassword: string;
  };

  const ctx = { title: "Register", basePath: config.basePath, success: null };

  if (password !== confirmPassword) {
    return reply.view("register", { ...ctx, error: "Passwords do not match" });
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    return reply.view("register", { ...ctx, error: "Invalid username format" });
  }
  if (password.length < 8) {
    return reply.view("register", { ...ctx, error: "Password must be at least 8 characters" });
  }

  try {
    await createUser(username, password, email);
    this.log.info({ username }, "User registered");
    return reply.view("register", { ...ctx, error: null, success: "Account created! You can now log in." });
  } catch (err: any) {
    this.log.error({ err, username }, "Registration failed");
    const msg = err.message?.toLowerCase().includes("exists") ? "Username already exists" : "Registration failed";
    return reply.view("register", { ...ctx, error: msg });
  }
}

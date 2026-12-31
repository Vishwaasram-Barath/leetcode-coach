import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { createServerClient } from "@supabase/ssr";
import { checkSession, sessionProblem } from "./session-state.ts";

// These use the real Supabase library against addresses on this computer.

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = `${encode({ alg: "HS256" })}.${encode({ sub: "made-up", exp: 4102444800 })}.c2ln`;
const session = {
  access_token: token,
  refresh_token: "made-up",
  expires_at: 4102444800,
  token_type: "bearer",
  user: { id: "made-up" },
};

function client(url: string, signedIn: boolean) {
  const cookies = signedIn
    ? [{ name: "sb-127-auth-token", value: `base64-${encode(session)}` }]
    : [];
  return createServerClient(url, "made-up-key", {
    cookies: { getAll: () => cookies, setAll: () => {} },
  });
}

const nothingThere = "http://127.0.0.1:1";

test("a session that can't be checked is 'unreachable', not signed out", async () => {
  const state = await checkSession(client(nothingThere, true));
  assert.equal(state.status, "unreachable");
});

test("a visitor with no session is signed out, even when Supabase is down", async () => {
  const state = await checkSession(client(nothingThere, false));
  assert.equal(state.status, "signed-out");
});

test("a server error is 'unreachable', and a rejected session is signed out", async () => {
  let reply = 500;
  const server = createServer((_request, response) => {
    response.writeHead(reply, { "content-type": "application/json" });
    response.end(JSON.stringify({ message: "made-up" }));
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as { port: number };
  const url = `http://127.0.0.1:${port}`;

  assert.equal((await checkSession(client(url, true))).status, "unreachable");
  reply = 401;
  assert.equal((await checkSession(client(url, true))).status, "signed-out");
  server.close();
});

test("actions say which of the two happened", () => {
  assert.match(sessionProblem("unreachable"), /Can't connect/);
  assert.match(sessionProblem("signed-out"), /sign in/);
});

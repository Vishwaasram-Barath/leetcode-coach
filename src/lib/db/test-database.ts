import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

// A throwaway Postgres database that lives in memory, for tests only.
// It never connects to Supabase.

const migrations = new URL("../../../supabase/migrations/", import.meta.url);

// The few things Supabase sets up before our SQL runs.
const supabaseStandIn = `
  create role anon;
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
  -- Supabase reads the signed-in user from the request. Here a setting does.
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('test.user_id', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  -- Supabase lets both roles use new tables unless a migration revokes it.
  alter default privileges in schema public
    grant all on tables to anon, authenticated;
`;

export async function createTestDatabase() {
  const db = new PGlite();
  await db.exec(supabaseStandIn);

  // Names start with a number, so sorting gives the order to run them in.
  const files = (await readdir(migrations)).filter((f) => f.endsWith(".sql"));
  for (const file of files.sort()) {
    await db.exec(await readFile(new URL(file, migrations), "utf8"));
  }
  return db;
}

export async function addUser(db: PGlite, id: string) {
  await db.query("insert into auth.users (id) values ($1)", [id]);
}

// Runs one statement the way Supabase would for this user (null = signed out),
// so Row Level Security applies.
export async function queryAs<Row>(
  db: PGlite,
  userId: string | null,
  sql: string,
  values: unknown[] = [],
) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('test.user_id', $1, true)", [userId ?? ""]);
    await tx.exec(`set local role ${userId ? "authenticated" : "anon"}`);
    return tx.query<Row>(sql, values);
  });
}

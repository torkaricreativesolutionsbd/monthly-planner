import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

export interface DatabaseEnv {
  DATABASE_URL?: string;
}

export function createDatabase(env: DatabaseEnv) {
  if (!env.DATABASE_URL) throw new Error("Database is not configured");
  return drizzle({ client: neon(env.DATABASE_URL) });
}

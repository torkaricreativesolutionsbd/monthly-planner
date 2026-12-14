import { sql } from "drizzle-orm";
import { authenticateRequest } from "../../_shared/auth";
import { createDatabase } from "../../_shared/db";

interface Env {
  CLERK_SECRET_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
  DATABASE_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function onRequestGet({ request, env }: PagesContext): Promise<Response> {
  const auth = await authenticateRequest(request, env);
  if (auth.status === "unauthenticated") return json({ error: "Authentication required" }, 401);
  if (auth.status === "misconfigured") return json({ error: "Authentication is not configured" }, 503);
  if (!env.DATABASE_URL) return json({ error: "Database is not configured" }, 503);

  try {
    await createDatabase(env).execute(sql`select 1`);
    return json({ database: "connected" }, 200);
  } catch {
    return json({ error: "Database connection failed" }, 503);
  }
}

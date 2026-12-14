import { authenticateRequest } from "../_shared/auth";

interface Env {
  CLERK_SECRET_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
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

  return json({ userId: auth.userId, sessionId: auth.sessionId }, 200);
}

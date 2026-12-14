import { createClerkClient } from "@clerk/backend";

interface Env {
  CLERK_SECRET_KEY?: string;
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

function json(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function onRequestGet({ request, env }: PagesContext): Promise<Response> {
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Authentication required" }, 401);
  }

  const authorizedParties = env.CLERK_AUTHORIZED_PARTIES
    ?.split(",")
    .map((party) => party.trim())
    .filter(Boolean);

  if (!env.CLERK_SECRET_KEY || !env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !authorizedParties?.length) {
    return json({ error: "Authentication is not configured" }, 503);
  }

  try {
    const clerk = createClerkClient({
      secretKey: env.CLERK_SECRET_KEY,
      publishableKey: env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    });
    const state = await clerk.authenticateRequest(request, { authorizedParties });

    if (!state.isAuthenticated) {
      return json({ error: "Authentication required" }, 401);
    }

    const auth = state.toAuth();
    if (!auth.userId) {
      return json({ error: "Authentication required" }, 401);
    }

    return json({ userId: auth.userId, sessionId: auth.sessionId }, 200);
  } catch {
    return json({ error: "Authentication could not be verified" }, 401);
  }
}

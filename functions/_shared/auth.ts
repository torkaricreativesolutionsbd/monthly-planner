import { createClerkClient } from "@clerk/backend";

export interface AuthEnv {
  CLERK_SECRET_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
}

export type RequestAuth =
  | { status: "authenticated"; userId: string; sessionId: string | null }
  | { status: "unauthenticated" }
  | { status: "misconfigured" };

export async function authenticateRequest(request: Request, env: AuthEnv): Promise<RequestAuth> {
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return { status: "unauthenticated" };

  const authorizedParties = env.CLERK_AUTHORIZED_PARTIES
    ?.split(",")
    .map((party) => party.trim())
    .filter(Boolean);

  if (!env.CLERK_SECRET_KEY || !authorizedParties?.length) return { status: "misconfigured" };

  try {
    const clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY });
    const state = await clerk.authenticateRequest(request, { authorizedParties });
    if (!state.isAuthenticated) return { status: "unauthenticated" };

    const auth = state.toAuth();
    if (!auth.userId) return { status: "unauthenticated" };

    return { status: "authenticated", userId: auth.userId, sessionId: auth.sessionId ?? null };
  } catch {
    return { status: "unauthenticated" };
  }
}

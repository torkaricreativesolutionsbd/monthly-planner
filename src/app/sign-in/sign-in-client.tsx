"use client";

import { SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
import { useEffect, useState } from "react";

type VerificationState =
  | { status: "checking" }
  | { status: "verified"; userId: string }
  | { status: "api-failed" }
  | { status: "database-failed" };

export function AuthProof({ mode }: { mode: "sign-in" | "sign-up" }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { signOut } = useClerk();
  const [verification, setVerification] = useState<VerificationState>({
    status: "checking",
  });

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    let cancelled = false;

    async function verifySession() {
      let currentCheck: "api" | "database" = "api";
      setVerification({ status: "checking" });
      try {
        const token = await getToken();
        if (!token) throw new Error("Missing session token");

        const response = await fetch("/api/me", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (!response.ok) {
          if (!cancelled) setVerification({ status: "api-failed" });
          return;
        }
        const result: { userId: string } = await response.json();

        currentCheck = "database";
        const databaseResponse = await fetch("/api/db/health", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!databaseResponse.ok) {
          if (!cancelled) setVerification({ status: "database-failed" });
          return;
        }

        if (!cancelled) {
          setVerification({ status: "verified", userId: result.userId });
        }
      } catch {
        if (!cancelled) {
          setVerification({ status: currentCheck === "api" ? "api-failed" : "database-failed" });
        }
      }
    }

    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [getToken, isLoaded, isSignedIn]);

  if (!isLoaded) {
    return <p className="auth-notice" role="status">Loading sign-in…</p>;
  }

  if (!isSignedIn) {
    return (
      <div className="auth-widget">
        {mode === "sign-in" ? (
          <SignIn
            routing="hash"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/sign-in"
          />
        ) : (
          <SignUp
            routing="hash"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/sign-in"
          />
        )}
      </div>
    );
  }

  return (
    <div className="auth-result" aria-live="polite">
      {verification.status === "checking" && (
        <p className="auth-notice" role="status">Checking the protected API…</p>
      )}
      {verification.status === "verified" && (
        <div className="auth-success">
          <strong>Google sign-in, protected API, and database connection succeeded.</strong>
          <span>Clerk user: {verification.userId}</span>
        </div>
      )}
      {verification.status === "api-failed" && (
        <p className="auth-notice" role="alert">
          Google sign-in worked, but the Pages Function could not verify the Clerk session. Check the Clerk Pages Function settings.
        </p>
      )}
      {verification.status === "database-failed" && (
        <p className="auth-notice" role="alert">
          Clerk session verified, but the Neon database check failed. Check the DATABASE_URL secret in Cloudflare Pages settings.
        </p>
      )}
      <button className="auth-signout" type="button" onClick={() => void signOut()}>
        Sign out
      </button>
    </div>
  );
}

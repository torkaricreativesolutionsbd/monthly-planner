"use client";

import { SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
import { useEffect, useState } from "react";

type VerificationState =
  | { status: "checking" }
  | { status: "verified"; userId: string }
  | { status: "failed" };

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
      setVerification({ status: "checking" });
      try {
        const token = await getToken();
        if (!token) throw new Error("Missing session token");

        const response = await fetch("/api/me", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Session verification failed");
        const result: { userId: string } = await response.json();

        const databaseResponse = await fetch("/api/db/health", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!databaseResponse.ok) throw new Error("Database connection failed");

        if (!cancelled) {
          setVerification({ status: "verified", userId: result.userId });
        }
      } catch {
        if (!cancelled) setVerification({ status: "failed" });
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
      {verification.status === "failed" && (
        <p className="auth-notice" role="alert">
          Sign-in succeeded, but the protected API or Neon database check failed. Check the Pages Function settings.
        </p>
      )}
      <button className="auth-signout" type="button" onClick={() => void signOut()}>
        Sign out
      </button>
    </div>
  );
}

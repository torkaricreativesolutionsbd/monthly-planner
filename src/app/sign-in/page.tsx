import Link from "next/link";
import { AuthProof } from "./sign-in-client";

export default function SignInPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" href="/" aria-label="Monthly Planner home">
          <span className="brand-symbol">m.</span>
          <span className="brand-copy">
            <strong>monthly planner</strong>
            <small>PERSONAL FINANCE</small>
          </span>
        </Link>
        <p className="auth-eyebrow">ACCOUNT ACCESS</p>
        <h1>Welcome back</h1>
        <p className="auth-description">
          Sign in with Google to verify your Monthly Planner account.
        </p>
        {configured ? (
          <AuthProof mode="sign-in" />
        ) : (
          <p className="auth-notice" role="status">
            Sign-in setup is not connected yet. The dashboard remains a sample-data preview.
          </p>
        )}
        <p className="auth-footnote">
          This preview does not store or display real financial records.
        </p>
      </section>
    </main>
  );
}

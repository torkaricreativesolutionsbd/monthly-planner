import Link from "next/link";
import { AuthProof } from "../sign-in/sign-in-client";

export default function SignUpPage() {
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
        <p className="auth-eyebrow">CREATE YOUR ACCOUNT</p>
        <h1>Get started</h1>
        <p className="auth-description">
          Create a Monthly Planner account with Google.
        </p>
        {configured ? (
          <AuthProof mode="sign-up" />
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

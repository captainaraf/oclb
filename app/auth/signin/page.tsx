import Link from 'next/link';
import AuthControls from '@/components/AuthControls';

export default function SignInPage() {
  return (
    <div className="page-wrap">
      <section className="card">
        <h1>Sign in with Google</h1>
        <p className="muted">
          Login is only required for contribution actions like creating/editing articles, proposing changes, and reputation
          workflows.
        </p>
        <AuthControls isAuthenticated={false} />
        <p className="muted" style={{ marginTop: 12 }}>
          By continuing you agree to community moderation and transparent contribution history.
        </p>
        <Link href="/">Back to home</Link>
      </section>
    </div>
  );
}

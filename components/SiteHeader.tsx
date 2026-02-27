import Link from 'next/link';
import AuthControls from '@/components/AuthControls';
import { getCurrentUserAndProfile } from '@/lib/data';

export default async function SiteHeader() {
  const { user, profile } = await getCurrentUserAndProfile();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          <img
            src="/logo.png"
            alt="OCLB Logo"
            height={40}
            style={{ height: '40px', width: 'auto', objectFit: 'contain' }}
          />
        </Link>

        <nav className="main-nav">
          <Link href="/browse">Browse</Link>
          <form action="/search" method="GET" className="header-search">
            <input name="q" placeholder="Search..." aria-label="Search" />
          </form>
          <Link href="/feedback">Contact & Feedback</Link>
          <Link href="/problem-solver">Problem Solver</Link>
          <Link href="/recommend-topic">Learning Path</Link>
          <Link href="/reputation">Reputation</Link>
          {user && <Link href="/profile">Profile</Link>}
          {profile && (profile.role === 'admin' || profile.role === 'moderator') && (
            <Link href="/admin">Admin</Link>
          )}
        </nav>

        <AuthControls isAuthenticated={Boolean(user)} userName={profile?.full_name} />
      </div>
    </header>
  );
}

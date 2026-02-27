import Link from 'next/link';
import AuthControls from '@/components/AuthControls';
import MobileMenuToggle from '@/components/MobileMenuToggle';
import MobileNavPortal from '@/components/MobileNavPortal';
import { getCurrentUserAndProfile } from '@/lib/data';

export default async function SiteHeader() {
  const { user, profile } = await getCurrentUserAndProfile();

  const navLinks = (
    <>
      <Link href="/browse">Browse</Link>
      <Link href="/feedback">Contact &amp; Feedback</Link>
      <Link href="/problem-solver">Problem Solver</Link>
      <Link href="/recommend-topic">Learning Path</Link>
      <Link href="/reputation">Reputation</Link>
      {user && <Link href="/profile">Profile</Link>}
      {profile && (profile.role === 'admin' || profile.role === 'moderator') && (
        <Link href="/admin">Admin</Link>
      )}
    </>
  );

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

        {/* Desktop nav */}
        <nav className="main-nav desktop-only">
          {navLinks}
          <form action="/search" method="GET" className="header-search">
            <input name="q" placeholder="Search..." aria-label="Search" />
          </form>
        </nav>

        {/* Desktop auth */}
        <div className="desktop-only">
          <AuthControls isAuthenticated={Boolean(user)} userName={profile?.full_name} />
        </div>

        {/* Mobile hamburger button */}
        <MobileMenuToggle />

        {/* Mobile nav content (portalled into drawer) */}
        <MobileNavPortal>
          <nav className="mobile-nav-links">
            {navLinks}
          </nav>
          <form action="/search" method="GET" className="mobile-search-form">
            <input name="q" placeholder="Search..." aria-label="Search" />
          </form>
          <div className="mobile-auth">
            <AuthControls isAuthenticated={Boolean(user)} userName={profile?.full_name} />
          </div>
        </MobileNavPortal>
      </div>
    </header>
  );
}

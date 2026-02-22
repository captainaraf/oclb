import Link from 'next/link';

export default function SiteFooter() {
    return (
        <footer className="site-footer">
            <div className="site-footer-inner">
                <div className="footer-brand">
                    <Link href="/">
                        <img
                            src="/logo.png"
                            alt="OCLB Logo"
                            height={50}
                            style={{ height: '50px', width: 'auto', objectFit: 'contain' }}
                        />
                    </Link>
                    <p className="muted footer-desc">
                        Open Curriculum Library Bangladesh is a community-driven initiative to provide accessible, high-quality, free educational resources aligned with the NCTB curriculum.
                    </p>
                </div>

                <div className="footer-links">
                    <div className="footer-column">
                        <h3>Explore</h3>
                        <Link href="/browse">Browse Curriculum</Link>
                        <Link href="/problem-solver">AI Problem Solver</Link>
                        <Link href="/recommend-topic">Learning Path</Link>
                    </div>
                    <div className="footer-column">
                        <h3>Community</h3>
                        <Link href="/reputation">Reputation System</Link>
                        <Link href="/suggest">Suggest Feature</Link>
                        <a href="https://github.com/captainaraf/oclb" target="_blank" rel="noopener noreferrer">GitHub</a>
                    </div>
                </div>
            </div>
            <div className="footer-bottom">
                <p className="muted">&copy; {new Date().getFullYear()} Open Curriculum Library Bangladesh. All rights reserved.</p>
            </div>
        </footer>
    );
}

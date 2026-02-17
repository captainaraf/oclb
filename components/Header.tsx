"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Header() {
    const router = useRouter();
    const [query, setQuery] = useState("");

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    }

    return (
        <header className="site-header">
            <div className="flag-bar" style={{ position: "absolute", top: 0, left: 0, right: 0 }} />
            <div className="site-header-inner">
                <Link href="/" className="site-logo">
                    <div>
                        <div className="site-logo-text">OCLB</div>
                        <div className="site-logo-sub">Open Curriculum Library of Bangladesh</div>
                    </div>
                </Link>
                <form className="search-box" onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Search topics..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </form>
                <nav className="site-nav">
                    <Link href="/">Home</Link>
                    <Link href="/browse">Browse</Link>
                </nav>
            </div>
        </header>
    );
}

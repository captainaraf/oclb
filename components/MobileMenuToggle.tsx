'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

export default function MobileMenuToggle() {
    const [mounted, setMounted] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const close = useCallback(() => setOpen(false), []);

    // Close menu on route change (clicking a link)
    useEffect(() => {
        if (!open) return;

        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (target.closest('.mobile-nav-overlay a')) {
                // small delay so navigation starts
                setTimeout(close, 80);
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [open, close]);

    // Lock body scroll when menu is open
    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    // Close on Escape key
    useEffect(() => {
        if (!open) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [open, close]);

    const menuContent = open && mounted ? (
        <div className="mobile-nav-overlay" onClick={(e) => {
            if ((e.target as HTMLElement).classList.contains('mobile-nav-overlay')) {
                close();
            }
        }}>
            <div className="mobile-nav-drawer" role="dialog" aria-modal="true">
                <div className="mobile-nav-header">
                    <span className="mobile-nav-title">Menu</span>
                    <button
                        className="mobile-close-btn"
                        onClick={close}
                        aria-label="Close menu"
                    >
                        ✕
                    </button>
                </div>
                <div className="mobile-nav-body" id="mobile-nav-portal" />
            </div>
        </div>
    ) : null;

    return (
        <>
            <button
                className="mobile-menu-btn"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
            >
                <span className={`hamburger-icon ${open ? 'open' : ''}`}>
                    <span />
                    <span />
                    <span />
                </span>
            </button>

            {mounted && open && menuContent && createPortal(menuContent, document.body)}
        </>
    );
}

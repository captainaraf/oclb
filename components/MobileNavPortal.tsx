'use client';

import { createPortal } from 'react-dom';
import { useEffect, useState, type ReactNode } from 'react';

export default function MobileNavPortal({ children }: { children: ReactNode }) {
    const [target, setTarget] = useState<Element | null>(null);

    useEffect(() => {
        // Observe DOM for the portal target (appears when drawer opens)
        const check = () => {
            const el = document.getElementById('mobile-nav-portal');
            setTarget(el);
        };

        check();

        const observer = new MutationObserver(check);
        observer.observe(document.body, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);

    if (!target) return null;
    return createPortal(children, target);
}

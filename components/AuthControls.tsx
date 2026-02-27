'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { env } from '@/lib/env';

interface Props {
  isAuthenticated: boolean;
  userName?: string | null;
}

export default function AuthControls({ isAuthenticated, userName }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  async function signInWithGoogle() {
    setLoading(true);
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next') || '/';

    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${env.appUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  async function signOut() {
    setLoading(true);
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  if (!isAuthenticated) {
    return (
      <button className="btn btn-primary" onClick={signInWithGoogle} disabled={loading}>
        {loading ? 'Signing in...' : 'Google Login'}
      </button>
    );
  }

  return (
    <div className="auth-menu">
      <span className="auth-name">{userName ?? 'User'}</span>
      <button className="btn btn-secondary" onClick={signOut} disabled={loading}>
        Sign out
      </button>
    </div>
  );
}

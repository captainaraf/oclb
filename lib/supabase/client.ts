'use client';

import { createBrowserClient } from '@supabase/ssr';
import { assertSupabaseConfig, env } from '@/lib/env';

export function createSupabaseBrowserClient() {
  assertSupabaseConfig();
  return createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
}

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

async function requireAdminUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/signin?next=/admin');
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, role')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
    redirect('/');
  }

  return { supabase, actorId: user.id };
}

export async function submitProductSuggestion(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const title = String(formData.get('title') ?? '').trim();
  const details = String(formData.get('details') ?? '').trim();
  const suggestionType = String(formData.get('suggestionType') ?? 'feature');
  const reporterName = String(formData.get('reporterName') ?? '').trim();
  const reporterEmail = String(formData.get('reporterEmail') ?? '').trim();

  if (title.length < 5 || details.length < 15) {
    redirect('/suggest?error=Please+write+a+clear+title+and+details');
  }

  const payload = {
    user_id: user?.id ?? null,
    reporter_name: reporterName || null,
    reporter_email: reporterEmail || null,
    title,
    details,
    suggestion_type: suggestionType,
  };

  const { error } = await supabase.from('product_suggestions').insert(payload);

  if (error) {
    redirect(`/suggest?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath('/suggest');
  revalidatePath('/admin');
  redirect('/suggest?submitted=1');
}

export async function reviewProductSuggestion(formData: FormData) {
  const { supabase, actorId } = await requireAdminUser();

  const suggestionId = String(formData.get('suggestionId') ?? '');
  const status = String(formData.get('status') ?? 'in_review');
  const priority = Number(formData.get('priority') ?? '3');
  const adminNote = String(formData.get('adminNote') ?? '').trim();

  const { error } = await supabase
    .from('product_suggestions')
    .update({
      status,
      priority,
      admin_note: adminNote || null,
      reviewed_by: actorId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', suggestionId);

  if (error) {
    throw new Error(error.message);
  }

  await supabase.from('admin_audit_logs').insert({
    actor_id: actorId,
    action: 'review_product_suggestion',
    target_table: 'product_suggestions',
    target_id: suggestionId,
    note: `Status=${status}; Priority=${priority}`,
  });

  revalidatePath('/admin');
  revalidatePath('/suggest');
  redirect('/admin#suggestions');
}

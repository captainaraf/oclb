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

export async function submitCommunityFeedback(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const title = String(formData.get('title') ?? '').trim();
  const details = String(formData.get('details') ?? '').trim();
  const feedbackType = String(formData.get('feedbackType') ?? 'feature');
  const reporterName = String(formData.get('reporterName') ?? '').trim();
  const reporterEmail = String(formData.get('reporterEmail') ?? '').trim();

  if (title.length < 5 || details.length < 15) {
    redirect('/feedback?error=Please+write+a+clear+title+and+details');
  }

  const payload = {
    user_id: user?.id ?? null,
    reporter_name: reporterName || null,
    reporter_email: reporterEmail || null,
    title,
    details,
    feedback_type: feedbackType,
  };

  const { error } = await supabase.from('community_feedback').insert(payload);

  if (error) {
    redirect(`/feedback?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath('/feedback');
  revalidatePath('/admin');
  redirect('/feedback?submitted=1');
}

export async function reviewCommunityFeedback(formData: FormData) {
  const { supabase, actorId } = await requireAdminUser();

  const feedbackId = String(formData.get('feedbackId') ?? '');
  const status = String(formData.get('status') ?? 'in_review');
  const priority = Number(formData.get('priority') ?? '3');
  const adminNote = String(formData.get('adminNote') ?? '').trim();

  const { error } = await supabase
    .from('community_feedback')
    .update({
      status,
      priority,
      admin_note: adminNote || null,
      reviewed_by: actorId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', feedbackId);

  if (error) {
    throw new Error(error.message);
  }

  await supabase.from('admin_audit_logs').insert({
    actor_id: actorId,
    action: 'review_community_feedback',
    target_table: 'community_feedback',
    target_id: feedbackId,
    note: `Status=${status}; Priority=${priority}`,
  });

  revalidatePath('/admin');
  revalidatePath('/feedback');
  redirect('/admin#feedback');
}

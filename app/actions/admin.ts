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

export async function setUserReputation(formData: FormData) {
  const { supabase, actorId } = await requireAdminUser();
  const userId = String(formData.get('userId') ?? '');
  const reputation = Number(formData.get('reputation') ?? '0');

  await supabase.from('user_profiles').update({ reputation }).eq('id', userId);

  await supabase.from('reputation_events').insert({
    user_id: userId,
    actor_id: actorId,
    delta: 0,
    reason: `Manual reputation override to ${reputation}`,
    source_table: 'admin_panel',
  });

  await supabase.from('admin_audit_logs').insert({
    actor_id: actorId,
    action: 'set_user_reputation',
    target_table: 'user_profiles',
    target_id: userId,
    note: `Reputation set to ${reputation}`,
  });

  revalidatePath('/admin');
  redirect('/admin');
}

export async function updateUserRole(formData: FormData) {
  const { supabase, actorId } = await requireAdminUser();
  const userId = String(formData.get('userId') ?? '');
  const role = String(formData.get('role') ?? 'student');

  await supabase.from('user_profiles').update({ role }).eq('id', userId);

  await supabase.from('admin_audit_logs').insert({
    actor_id: actorId,
    action: 'update_user_role',
    target_table: 'user_profiles',
    target_id: userId,
    note: `Role changed to ${role}`,
  });

  revalidatePath('/admin');
  redirect('/admin');
}

export async function createCurriculumItem(formData: FormData) {
  const { supabase, actorId } = await requireAdminUser();

  const entity = String(formData.get('entity') ?? '');
  const title = String(formData.get('title') ?? '');
  const slug = String(formData.get('slug') ?? '');

  if (entity === 'class') {
    const gradeLevel = Number(formData.get('gradeLevel') ?? '0');
    const sortOrder = Number(formData.get('sortOrder') ?? gradeLevel);
    await supabase.from('curriculum_classes').insert({ slug, title, grade_level: gradeLevel, sort_order: sortOrder });
  }

  if (entity === 'group') {
    const classId = String(formData.get('classId') ?? '');
    const sortOrder = Number(formData.get('sortOrder') ?? '1');
    await supabase.from('curriculum_groups').insert({ class_id: classId, slug, title, sort_order: sortOrder });
  }

  if (entity === 'subject') {
    const groupId = String(formData.get('groupId') ?? '');
    const sortOrder = Number(formData.get('sortOrder') ?? '1');
    await supabase.from('curriculum_subjects').insert({ group_id: groupId, slug, title, sort_order: sortOrder });
  }

  if (entity === 'chapter') {
    const subjectId = String(formData.get('subjectId') ?? '');
    const chapterNo = Number(formData.get('chapterNo') ?? '1');
    await supabase.from('curriculum_chapters').insert({
      subject_id: subjectId,
      slug,
      title,
      chapter_no: chapterNo,
      summary: String(formData.get('summary') ?? ''),
    });
  }

  if (entity === 'topic') {
    const chapterId = String(formData.get('chapterId') ?? '');
    const topicNo = Number(formData.get('topicNo') ?? '1');
    await supabase.from('curriculum_topics').insert({
      chapter_id: chapterId,
      slug,
      title,
      topic_no: topicNo,
      summary: String(formData.get('summary') ?? ''),
    });
  }

  await supabase.from('admin_audit_logs').insert({
    actor_id: actorId,
    action: 'create_curriculum_item',
    target_table: `curriculum_${entity}s`,
    note: `Created ${entity} ${title}`,
  });

  revalidatePath('/admin');
  revalidatePath('/browse');
  redirect('/admin');
}

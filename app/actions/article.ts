'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

async function getPolicyValue(key: string, fallback: number) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from('reputation_policy').select('value').eq('key', key).maybeSingle();
  return data?.value ?? fallback;
}

export async function submitArticleChange(formData: FormData) {
  const topicId = String(formData.get('topicId') ?? '');
  const topicSlug = String(formData.get('topicSlug') ?? '');
  const hasArticle = String(formData.get('hasArticle') ?? 'false') === 'true';
  const actionType = String(formData.get('actionType') ?? 'edit');
  const markdown = String(formData.get('markdown') ?? '');
  const reason = String(formData.get('reason') ?? '');
  const aiAssisted = String(formData.get('aiAssisted') ?? 'false') === 'true';

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth/signin?next=/topic/${topicSlug}`);
  }

  const { data: canDirectEditData } = await supabase.rpc('can_direct_edit', {
    p_user: user.id,
  });
  const canDirectEdit = Boolean(canDirectEditData);
  const { data: topicData } = await supabase
    .from('curriculum_topics')
    .select('id, title, body_markdown')
    .eq('id', topicId)
    .maybeSingle();
  const topicTitle = topicData?.title ?? 'Topic Article';

  if (canDirectEdit && actionType !== 'mistake_report') {
    if (actionType === 'delete') {
      const { data: clearedTopic, error: deleteError } = await supabase
        .from('curriculum_topics')
        .update({ body_markdown: null })
        .eq('id', topicId)
        .select('id')
        .maybeSingle();
      if (deleteError) {
        throw new Error(deleteError.message);
      }

      const reward = await getPolicyValue('reward_article_delete', 15);
      if (clearedTopic) {
        await supabase.rpc('add_reputation', {
          p_user: user.id,
          p_actor: user.id,
          p_delta: reward,
          p_reason: 'Direct article removal',
          p_source_table: 'curriculum_topics',
          p_source_id: clearedTopic.id,
        });
      }
    } else {
      const isCreate = actionType === 'create' || !hasArticle;
      const { data: updatedTopic, error } = await supabase
        .from('curriculum_topics')
        .update({
          body_markdown: markdown,
        })
        .eq('id', topicId)
        .select('id, title, body_markdown')
        .single();
      if (error || !updatedTopic) {
        throw new Error(error?.message ?? 'Could not save topic content');
      }

      await supabase.from('article_revisions').insert({
        topic_id: updatedTopic.id,
        editor_id: user.id,
        title: updatedTopic.title ?? topicTitle,
        markdown: updatedTopic.body_markdown ?? '',
        change_summary: reason || (isCreate ? 'Direct article creation' : 'Direct article edit'),
        is_ai_assisted: aiAssisted,
      });

      await supabase.rpc('register_contributor', {
        p_topic: updatedTopic.id,
        p_user: user.id,
        p_kind: isCreate ? 'create' : 'edit',
      });

      const reward = await getPolicyValue(isCreate ? 'reward_article_create' : 'reward_article_edit', isCreate ? 30 : 12);
      await supabase.rpc('add_reputation', {
        p_user: user.id,
        p_actor: user.id,
        p_delta: reward,
        p_reason: isCreate ? 'Direct article creation' : 'Direct article edit',
        p_source_table: 'curriculum_topics',
        p_source_id: updatedTopic.id,
      });
    }
  } else {
    const payload: Record<string, string | boolean> = {
      topic_id: topicId,
      markdown,
      is_ai_assisted: aiAssisted,
    };

    await supabase.from('change_proposals').insert({
      proposer_id: user.id,
      topic_id: topicId,
      target_type: 'article',
      action_type: actionType,
      reason,
      proposed_payload: payload,
      status: 'pending',
    });
  }

  revalidatePath(`/topic/${topicSlug}`);
  redirect(`/topic/${topicSlug}`);
}

export async function approveProposal(formData: FormData) {
  const proposalId = String(formData.get('proposalId') ?? '');
  const topicSlug = String(formData.get('topicSlug') ?? '');
  const reviewNote = String(formData.get('reviewNote') ?? 'Approved');

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc('approve_article_proposal', {
    p_proposal_id: proposalId,
    p_review_note: reviewNote,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (topicSlug) {
    revalidatePath(`/topic/${topicSlug}`);
  }
  revalidatePath('/admin');
  redirect(topicSlug ? `/topic/${topicSlug}` : '/admin');
}

export async function rejectProposal(formData: FormData) {
  const proposalId = String(formData.get('proposalId') ?? '');
  const topicSlug = String(formData.get('topicSlug') ?? '');
  const reviewNote = String(formData.get('reviewNote') ?? 'Rejected');

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc('reject_article_proposal', {
    p_proposal_id: proposalId,
    p_review_note: reviewNote,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (topicSlug) {
    revalidatePath(`/topic/${topicSlug}`);
  }
  revalidatePath('/admin');
  redirect(topicSlug ? `/topic/${topicSlug}` : '/admin');
}
export async function createTopicProposal(formData: FormData) {
  const chapterId = String(formData.get('chapterId') ?? '');
  const chapterSlug = String(formData.get('chapterSlug') ?? '');
  const title = String(formData.get('title') ?? '');
  const slug = String(formData.get('slug') ?? '');
  const topicNo = Number(formData.get('topicNo') ?? '1');
  const summary = String(formData.get('summary') ?? '');

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth/signin?next=/chapter/${chapterSlug}`);
  }

  const { data: canDirectEditData } = await supabase.rpc('can_direct_edit', {
    p_user: user.id,
  });
  const canDirectEdit = Boolean(canDirectEditData);

  if (canDirectEdit) {
    const { data: newTopic, error } = await supabase
      .from('curriculum_topics')
      .insert({
        chapter_id: chapterId,
        slug,
        title,
        topic_no: topicNo,
        summary,
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    await supabase.rpc('add_reputation', {
      p_user: user.id,
      p_actor: user.id,
      p_delta: 30, // reward_article_create
      p_reason: 'Direct topic creation',
      p_source_table: 'curriculum_topics',
      p_source_id: newTopic.id,
    });

    revalidatePath(`/chapter/${chapterSlug}`);
    revalidatePath('/browse');
    redirect(`/topic/${slug}`);
  } else {
    await supabase.from('change_proposals').insert({
      proposer_id: user.id,
      chapter_id: chapterId,
      target_type: 'topic', // this is correct based on column constraint check
      action_type: 'curriculum_edit',
      reason: 'Proposing a new topic for this chapter',
      proposed_payload: {
        title,
        slug,
        topic_no: topicNo,
        summary,
      },
      status: 'pending',
    });

    revalidatePath(`/chapter/${chapterSlug}`);
    redirect(`/chapter/${chapterSlug}?submitted=1`);
  }
}
export async function submitTopicManagement(formData: FormData) {
  const topicId = String(formData.get('topicId') ?? '');
  const topicSlug = String(formData.get('topicSlug') ?? '');
  const chapterSlug = String(formData.get('chapterSlug') ?? '');
  const actionType = String(formData.get('actionType') ?? 'edit');
  const title = String(formData.get('title') ?? '');
  const slug = String(formData.get('slug') ?? '');
  const summary = String(formData.get('summary') ?? '');
  const topicNo = Number(formData.get('topicNo') ?? '1');
  const reason = String(formData.get('reason') ?? '');

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth/signin?next=/topic/${topicSlug}`);
  }

  const { data: canDirectEditData } = await supabase.rpc('can_direct_edit', {
    p_user: user.id,
  });
  const canDirectEdit = Boolean(canDirectEditData);

  if (canDirectEdit) {
    if (actionType === 'delete') {
      const { error } = await supabase.from('curriculum_topics').delete().eq('id', topicId);
      if (error) {
        throw new Error(error.message);
      }

      await supabase.rpc('add_reputation', {
        p_user: user.id,
        p_actor: user.id,
        p_delta: 15,
        p_reason: 'Direct topic removal',
      });

      revalidatePath(`/chapter/${chapterSlug}`);
      revalidatePath('/browse');
      redirect(`/chapter/${chapterSlug}`);
    } else {
      const { error } = await supabase
        .from('curriculum_topics')
        .update({
          title,
          slug,
          summary,
          topic_no: topicNo,
        })
        .eq('id', topicId);
      if (error) {
        throw new Error(error.message);
      }

      await supabase.rpc('add_reputation', {
        p_user: user.id,
        p_actor: user.id,
        p_delta: 12,
        p_reason: 'Direct topic update',
      });

      revalidatePath(`/topic/${slug}`);
      revalidatePath(`/chapter/${chapterSlug}`);
      revalidatePath('/browse');
      redirect(`/topic/${slug}`);
    }
  } else {
    await supabase.from('change_proposals').insert({
      proposer_id: user.id,
      topic_id: topicId,
      target_type: 'topic',
      action_type: actionType === 'delete' ? 'curriculum_delete' : 'curriculum_edit',
      reason,
      proposed_payload: {
        title,
        slug,
        summary,
        topic_no: topicNo,
      },
      status: 'pending',
    });

    revalidatePath(`/topic/${topicSlug}`);
    redirect(`/topic/${topicSlug}?submitted=1`);
  }
}

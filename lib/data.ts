import { cache } from 'react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/lib/types';

export const getCurrentUserAndProfile = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null as UserProfile | null };
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, full_name, avatar_url, reputation, role, bio')
    .eq('id', user.id)
    .maybeSingle<UserProfile>();

  return {
    user,
    profile: profile ?? null,
  };
});

export async function getCurriculumTree() {
  const supabase = await createSupabaseServerClient();

  const { data: classes, error } = await supabase
    .from('curriculum_classes')
    .select(
      `
      id,
      slug,
      title,
      grade_level,
      sort_order,
      groups:curriculum_groups(
        id,
        class_id,
        slug,
        title,
        sort_order,
        subjects:curriculum_subjects(
          id,
          group_id,
          slug,
          title,
          sort_order,
          chapters:curriculum_chapters(
            id,
            subject_id,
            slug,
            title,
            chapter_no,
            summary,
            topics:curriculum_topics(
              id,
              slug,
              title,
              topic_no,
              summary
            )
          )
        )
      )
      `,
    )
    .order('sort_order', { ascending: true })
    .order('sort_order', { foreignTable: 'curriculum_groups', ascending: true })
    .order('sort_order', { foreignTable: 'curriculum_groups.curriculum_subjects', ascending: true })
    .order('chapter_no', {
      foreignTable: 'curriculum_groups.curriculum_subjects.curriculum_chapters',
      ascending: true,
    })
    .order('topic_no', {
      foreignTable: 'curriculum_groups.curriculum_subjects.curriculum_chapters.curriculum_topics',
      ascending: true,
    });

  if (error) {
    throw new Error(error.message);
  }

  return classes ?? [];
}

export async function getSubjectBySlugs(classSlug: string, groupSlug: string, subjectSlug: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('curriculum_subjects')
    .select(
      `
      id,
      slug,
      title,
      sort_order,
      group:curriculum_groups!inner(
        id,
        slug,
        title,
        class:curriculum_classes!inner(
          id,
          slug,
          title,
          grade_level
        )
      ),
      chapters:curriculum_chapters(
        id,
        slug,
        title,
        chapter_no,
        summary,
        topics:curriculum_topics(
          id,
          slug,
          title,
          topic_no,
          summary
        )
      )
      `,
    )
    .eq('slug', subjectSlug)
    .eq('curriculum_groups.slug', groupSlug)
    .eq('curriculum_groups.curriculum_classes.slug', classSlug)
    .order('chapter_no', { foreignTable: 'curriculum_chapters', ascending: true })
    .order('topic_no', {
      foreignTable: 'curriculum_chapters.curriculum_topics',
      ascending: true,
    })
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getChapterWithTopics(chapterSlug: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('curriculum_chapters')
    .select(
      `
      id,
      slug,
      title,
      chapter_no,
      summary,
      topics:curriculum_topics(
        id,
        slug,
        title,
        topic_no,
        summary
      ),
      subject:curriculum_subjects!inner(
        id,
        slug,
        title,
        group:curriculum_groups!inner(
          id,
          slug,
          title,
          class:curriculum_classes!inner(
            id,
            slug,
            title,
            grade_level
          )
        )
      )
      `,
    )
    .eq('slug', chapterSlug)
    .order('topic_no', { foreignTable: 'curriculum_topics', ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getTopicBundle(topicSlug: string) {
  const supabase = await createSupabaseServerClient();

  const { data: topic, error: topicError } = await supabase
    .from('curriculum_topics')
    .select(
      `
      id,
      slug,
      title,
      topic_no,
      summary,
      body_markdown,
      chapter:curriculum_chapters!inner(
        id,
        slug,
        title,
        chapter_no,
        subject:curriculum_subjects!inner(
          id,
          slug,
          title,
          group:curriculum_groups!inner(
            id,
            slug,
            title,
            class:curriculum_classes!inner(
              id,
              slug,
              title,
              grade_level
            )
          )
        )
      )
      `,
    )
    .eq('slug', topicSlug)
    .limit(1)
    .maybeSingle();

  if (topicError) {
    throw new Error(topicError.message);
  }

  if (!topic) {
    return null;
  }

  const article = topic.body_markdown
    ? {
      id: topic.id,
      topic_id: topic.id,
      title: topic.title,
      markdown: topic.body_markdown,
    }
    : null;

  const { data: problems } = await supabase
    .from('practice_problems')
    .select('id, question_markdown, solution_markdown, difficulty')
    .eq('topic_id', topic.id)
    .order('created_at', { ascending: true });

  const { data: proposals } = await supabase
    .from('change_proposals')
    .select(
      `
      id,
      proposer_id,
      action_type,
      reason,
      status,
      created_at,
      proposed_payload,
      proposer:user_profiles!change_proposals_proposer_id_fkey(
        id,
        full_name,
        reputation,
        role
      )
      `,
    )
    .eq('topic_id', topic.id)
    .eq('target_type', 'article')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  const contributors = article
    ? (
      await supabase
        .from('article_contributors')
        .select(
          `
            topic_id,
            contribution_count,
            contribution_type,
            user:user_profiles!article_contributors_user_id_fkey(
              id,
              full_name,
              avatar_url,
              reputation,
              role
            )
            `,
        )
        .eq('topic_id', topic.id)
        .order('contribution_count', { ascending: false })
    ).data ?? []
    : [];

  return {
    topic,
    article,
    problems: problems ?? [],
    proposals: proposals ?? [],
    contributors,
  };
}

export async function getAdminDashboardData() {
  const supabase = await createSupabaseServerClient();

  const [{ data: users }, { data: pendingProposals }, { data: recentEvents }, { data: classes }, { data: groups }, { data: subjects }, { data: chapters }, { data: feedback }] = await Promise.all([
    supabase
      .from('user_profiles')
      .select('id, full_name, reputation, role, created_at')
      .order('reputation', { ascending: false })
      .limit(50),
    supabase
      .from('change_proposals')
      .select(
        `
        id,
        target_type,
        action_type,
        reason,
        created_at,
        topic_id,
        chapter_id,
        proposer:user_profiles!change_proposals_proposer_id_fkey(id, full_name, reputation),
        topic:curriculum_topics(id, title, slug, chapter:curriculum_chapters(id, title, slug)),
        chapter:curriculum_chapters!change_proposals_chapter_id_fkey(id, title, slug)
        `,
      )
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('reputation_events')
      .select('id, user_id, actor_id, delta, reason, created_at')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase.from('curriculum_classes').select('id, slug, title, grade_level').order('sort_order', { ascending: true }),
    supabase
      .from('curriculum_groups')
      .select('id, class_id, slug, title')
      .order('sort_order', { ascending: true }),
    supabase
      .from('curriculum_subjects')
      .select('id, group_id, slug, title')
      .order('sort_order', { ascending: true }),
    supabase
      .from('curriculum_chapters')
      .select('id, subject_id, slug, title, chapter_no')
      .order('chapter_no', { ascending: true }),
    supabase
      .from('community_feedback')
      .select(
        `
        id,
        title,
        details,
        feedback_type,
        status,
        priority,
        admin_note,
        created_at,
        reporter_name,
        reporter_email,
        user:user_profiles!community_feedback_user_id_fkey(id, full_name, reputation)
        `,
      )
      .order('created_at', { ascending: false })
      .limit(120),
  ]);

  return {
    users: users ?? [],
    pendingProposals: pendingProposals ?? [],
    recentEvents: recentEvents ?? [],
    classes: classes ?? [],
    groups: groups ?? [],
    subjects: subjects ?? [],
    chapters: chapters ?? [],
    feedback: feedback ?? [],
  };
}

export async function getPublicFeedbackBoard() {
  const supabase = await createSupabaseServerClient();

  const { data: feedback } = await supabase
    .from('community_feedback')
    .select('id, title, details, feedback_type, status, priority, created_at')
    .in('status', ['open', 'in_review', 'planned', 'completed'])
    .order('created_at', { ascending: false })
    .limit(40);

  return feedback ?? [];
}

export async function userCanDirectEdit(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc('can_direct_edit', { p_user: userId });
  if (error) {
    return false;
  }
  return Boolean(data);
}

export async function userCanReviewProposals(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc('can_review_proposal', { p_user: userId });
  if (error) {
    return false;
  }
  return Boolean(data);
}

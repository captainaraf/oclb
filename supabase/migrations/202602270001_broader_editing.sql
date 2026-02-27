-- Migration: support broader curriculum editing by users

-- 1. Rename and generalize the approval function
drop function if exists public.approve_article_proposal(uuid, text);

create or replace function public.approve_curriculum_proposal(
  p_proposal_id uuid,
  p_review_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_proposal public.change_proposals%rowtype;
  v_target_id uuid;
  v_reward integer;
BEGIN
  if v_actor is null then
    raise exception 'Authentication required';
  end if;

  if not public.can_review_proposal(v_actor) then
    raise exception 'Not enough privileges to review proposals';
  end if;

  select *
  into v_proposal
  from public.change_proposals
  where id = p_proposal_id
    and status = 'pending'
  for update;

  if not found then
    raise exception 'Pending proposal not found';
  end if;

  -- Logic for ARTICLE edits
  if v_proposal.target_type = 'article' then
    v_target_id := coalesce(
      (v_proposal.proposed_payload ->> 'topic_id')::uuid,
      v_proposal.topic_id
    );

    if v_target_id is null then
      raise exception 'No target topic found for article proposal';
    end if;

    if v_proposal.action_type in ('create', 'edit', 'ai_review_update') then
      update public.curriculum_topics
      set
        title = coalesce(nullif(v_proposal.proposed_payload ->> 'title', ''), title),
        body_markdown = coalesce(v_proposal.proposed_payload ->> 'markdown', body_markdown, ''),
        updated_at = now()
      where id = v_target_id;

      insert into public.article_revisions(topic_id, editor_id, title, markdown, change_summary, is_ai_assisted)
      select
        ct.id,
        v_proposal.proposer_id,
        ct.title,
        coalesce(ct.body_markdown, ''),
        coalesce(v_proposal.reason, 'Article updated from approved proposal'),
        coalesce((v_proposal.proposed_payload ->> 'is_ai_assisted')::boolean, false)
      from public.curriculum_topics ct
      where ct.id = v_target_id;

      perform public.register_contributor(
        v_target_id,
        v_proposal.proposer_id,
        case when v_proposal.action_type = 'create' then 'create' else 'edit' end
      );

      select value into v_reward
      from public.reputation_policy
      where key = case when v_proposal.action_type = 'create' then 'reward_article_create' else 'reward_article_edit' end;

      perform public.add_reputation(
        v_proposal.proposer_id,
        v_actor,
        coalesce(v_reward, case when v_proposal.action_type = 'create' then 30 else 12 end),
        case when v_proposal.action_type = 'create' then 'Approved new article' else 'Approved article edit' end,
        'change_proposals',
        v_proposal.id
      );

    elsif v_proposal.action_type = 'delete' then
      update public.curriculum_topics
      set body_markdown = null, updated_at = now()
      where id = v_target_id;

      select value into v_reward from public.reputation_policy where key = 'reward_article_delete';
      perform public.add_reputation(v_proposal.proposer_id, v_actor, coalesce(v_reward, 15), 'Approved article removal', 'change_proposals', v_proposal.id);
    end if;

  -- Logic for CURRICULUM structure edits (group, subject, chapter, topic)
  elsif v_proposal.action_type = 'curriculum_edit' then
    if v_proposal.target_type = 'topic' then
      if v_proposal.topic_id is not null then
        update public.curriculum_topics
        set
          title = coalesce(v_proposal.proposed_payload ->> 'title', title),
          slug = coalesce(v_proposal.proposed_payload ->> 'slug', slug),
          summary = coalesce(v_proposal.proposed_payload ->> 'summary', summary),
          topic_no = coalesce((v_proposal.proposed_payload ->> 'topic_no')::integer, topic_no),
          updated_at = now()
        where id = v_proposal.topic_id;
        v_target_id := v_proposal.topic_id;
      else
        insert into public.curriculum_topics (chapter_id, slug, title, topic_no, summary)
        values (
          v_proposal.chapter_id,
          v_proposal.proposed_payload ->> 'slug',
          v_proposal.proposed_payload ->> 'title',
          (v_proposal.proposed_payload ->> 'topic_no')::integer,
          v_proposal.proposed_payload ->> 'summary'
        )
        returning id into v_target_id;
      end if;
      perform public.add_reputation(v_proposal.proposer_id, v_actor, 12, 'Approved topic curriculum change', 'curriculum_topics', v_target_id);

    elsif v_proposal.target_type = 'chapter' then
      if v_proposal.chapter_id is not null then
        update public.curriculum_chapters
        set
          title = coalesce(v_proposal.proposed_payload ->> 'title', title),
          slug = coalesce(v_proposal.proposed_payload ->> 'slug', slug),
          summary = coalesce(v_proposal.proposed_payload ->> 'summary', summary),
          chapter_no = coalesce((v_proposal.proposed_payload ->> 'chapter_no')::integer, chapter_no)
        where id = v_proposal.chapter_id;
        v_target_id := v_proposal.chapter_id;
      else
        insert into public.curriculum_chapters (subject_id, slug, title, chapter_no, summary)
        values (
          (v_proposal.proposed_payload ->> 'subject_id')::uuid,
          v_proposal.proposed_payload ->> 'slug',
          v_proposal.proposed_payload ->> 'title',
          (v_proposal.proposed_payload ->> 'chapter_no')::integer,
          v_proposal.proposed_payload ->> 'summary'
        )
        returning id into v_target_id;
      end if;
      perform public.add_reputation(v_proposal.proposer_id, v_actor, 15, 'Approved chapter curriculum change', 'curriculum_chapters', v_target_id);

    elsif v_proposal.target_type = 'subject' then
      -- subject_id would need to be in change_proposals but it's not currently. 
      -- We can use proposed_payload or add a generic target_id to the table.
      -- Given existing structure, let's assume subject_id is in payload if not available.
      declare
        v_sub_id uuid := (v_proposal.proposed_payload ->> 'subject_id')::uuid;
      begin
        if v_sub_id is not null then
          update public.curriculum_subjects
          set
            title = coalesce(v_proposal.proposed_payload ->> 'title', title),
            slug = coalesce(v_proposal.proposed_payload ->> 'slug', slug),
            subject_code = coalesce(v_proposal.proposed_payload ->> 'subject_code', subject_code),
            sort_order = coalesce((v_proposal.proposed_payload ->> 'sort_order')::integer, sort_order)
          where id = v_sub_id;
          v_target_id := v_sub_id;
        else
          insert into public.curriculum_subjects (group_id, slug, title, subject_code, sort_order)
          values (
            (v_proposal.proposed_payload ->> 'group_id')::uuid,
            v_proposal.proposed_payload ->> 'slug',
            v_proposal.proposed_payload ->> 'title',
            v_proposal.proposed_payload ->> 'subject_code',
            (v_proposal.proposed_payload ->> 'sort_order')::integer
          )
          returning id into v_target_id;
        end if;
      end;
      perform public.add_reputation(v_proposal.proposer_id, v_actor, 20, 'Approved subject curriculum change', 'curriculum_subjects', v_target_id);

    elsif v_proposal.target_type = 'group' then
      declare
        v_grp_id uuid := (v_proposal.proposed_payload ->> 'group_id')::uuid;
      begin
        if v_grp_id is not null then
          update public.curriculum_groups
          set
            title = coalesce(v_proposal.proposed_payload ->> 'title', title),
            slug = coalesce(v_proposal.proposed_payload ->> 'slug', slug),
            sort_order = coalesce((v_proposal.proposed_payload ->> 'sort_order')::integer, sort_order)
          where id = v_grp_id;
          v_target_id := v_grp_id;
        else
          insert into public.curriculum_groups (class_id, slug, title, sort_order)
          values (
            (v_proposal.proposed_payload ->> 'class_id')::uuid,
            v_proposal.proposed_payload ->> 'slug',
            v_proposal.proposed_payload ->> 'title',
            (v_proposal.proposed_payload ->> 'sort_order')::integer
          )
          returning id into v_target_id;
        end if;
      end;
      perform public.add_reputation(v_proposal.proposer_id, v_actor, 25, 'Approved group curriculum change', 'curriculum_groups', v_target_id);
    end if;

  elsif v_proposal.action_type = 'curriculum_delete' then
    if v_proposal.target_type = 'topic' then
      delete from public.curriculum_topics where id = v_proposal.topic_id;
      v_target_id := v_proposal.topic_id;
    elsif v_proposal.target_type = 'chapter' then
      delete from public.curriculum_chapters where id = v_proposal.chapter_id;
      v_target_id := v_proposal.chapter_id;
    elsif v_proposal.target_type = 'subject' then
      delete from public.curriculum_subjects where id = (v_proposal.proposed_payload ->> 'subject_id')::uuid;
      v_target_id := (v_proposal.proposed_payload ->> 'subject_id')::uuid;
    elsif v_proposal.target_type = 'group' then
      delete from public.curriculum_groups where id = (v_proposal.proposed_payload ->> 'group_id')::uuid;
      v_target_id := (v_proposal.proposed_payload ->> 'group_id')::uuid;
    end if;
    perform public.add_reputation(v_proposal.proposer_id, v_actor, 15, 'Approved curriculum removal', 'change_proposals', v_proposal.id);
  end if;

  update public.change_proposals
  set
    status = 'approved',
    reviewer_id = v_actor,
    review_note = p_review_note,
    reviewed_at = now()
  where id = v_proposal.id;

  select value into v_reward from public.reputation_policy where key = 'reward_proposal_review';
  perform public.add_reputation(v_actor, v_actor, coalesce(v_reward, 6), 'Reviewed and approved proposal', 'change_proposals', v_proposal.id);

  return v_target_id;
end;
$$;

-- 2. Update reject function name to match
drop function if exists public.reject_article_proposal(uuid, text);

create or replace function public.reject_curriculum_proposal(
  p_proposal_id uuid,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'Authentication required';
  end if;

  if not public.can_review_proposal(v_actor) then
    raise exception 'Not enough privileges to reject proposals';
  end if;

  update public.change_proposals
  set
    status = 'rejected',
    reviewer_id = v_actor,
    review_note = p_review_note,
    reviewed_at = now()
  where id = p_proposal_id
    and status = 'pending';

  if not found then
    raise exception 'Pending proposal not found';
  end if;
end;
$$;

-- 3. Update RLS policies to allow direct editing by high-reputation users
-- Tables: curriculum_groups, curriculum_subjects, curriculum_chapters, curriculum_topics

create policy curriculum_groups_direct_editor_mutate on public.curriculum_groups
  for all
  using (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())))
  with check (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())));

create policy curriculum_subjects_direct_editor_mutate on public.curriculum_subjects
  for all
  using (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())))
  with check (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())));

create policy curriculum_chapters_direct_editor_mutate on public.curriculum_chapters
  for all
  using (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())))
  with check (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())));

-- curriculum_topics already had some policies, let's make it consistent
drop policy if exists curriculum_topics_direct_editor_update on public.curriculum_topics;
create policy curriculum_topics_direct_editor_mutate on public.curriculum_topics
  for all
  using (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())))
  with check (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())));

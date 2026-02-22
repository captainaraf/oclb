create extension if not exists pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE app_role AS ENUM ('student', 'trusted_editor', 'moderator', 'admin');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'proposal_action') THEN
    CREATE TYPE proposal_action AS ENUM ('create', 'edit', 'delete', 'mistake_report', 'ai_generate', 'ai_review_update', 'curriculum_edit');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'proposal_status') THEN
    CREATE TYPE proposal_status AS ENUM ('pending', 'approved', 'rejected');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'suggestion_type') THEN
    CREATE TYPE suggestion_type AS ENUM ('feature', 'improvement', 'bug', 'content', 'other');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'suggestion_status') THEN
    CREATE TYPE suggestion_status AS ENUM ('open', 'in_review', 'planned', 'completed', 'rejected');
  END IF;
END
$$;

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  reputation integer not null default 0,
  role app_role not null default 'student',
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reputation_policy (
  key text primary key,
  value integer not null,
  description text
);

insert into public.reputation_policy(key, value, description)
values
  ('direct_edit_min', 250, 'Minimum reputation to publish changes directly without proposal.'),
  ('proposal_review_min', 500, 'Minimum reputation to approve/reject proposals.'),
  ('reward_article_create', 30, 'Reward for adding new topic content.'),
  ('reward_article_edit', 12, 'Reward for improving existing topic content.'),
  ('reward_article_delete', 15, 'Reward for removing outdated/incorrect topic content.'),
  ('reward_mistake_report', 8, 'Reward for approved mistake reports.'),
  ('reward_proposal_review', 6, 'Reward for approving valid proposals.')
on conflict (key) do nothing;

create table if not exists public.curriculum_classes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  grade_level integer not null,
  sort_order integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.curriculum_groups (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.curriculum_classes(id) on delete cascade,
  slug text not null,
  title text not null,
  sort_order integer not null,
  created_at timestamptz not null default now(),
  unique(class_id, slug)
);

create table if not exists public.curriculum_subjects (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.curriculum_groups(id) on delete cascade,
  slug text not null,
  title text not null,
  subject_code text,
  sort_order integer not null,
  created_at timestamptz not null default now(),
  unique(group_id, slug)
);

create table if not exists public.curriculum_chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.curriculum_subjects(id) on delete cascade,
  slug text not null unique,
  title text not null,
  chapter_no integer not null,
  summary text,
  created_at timestamptz not null default now(),
  unique(subject_id, chapter_no)
);

create table if not exists public.curriculum_topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.curriculum_chapters(id) on delete cascade,
  slug text not null unique,
  title text not null,
  topic_no integer not null,
  summary text,
  body_markdown text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(chapter_id, topic_no)
);

create table if not exists public.article_revisions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.curriculum_topics(id) on delete cascade,
  editor_id uuid not null references public.user_profiles(id),
  title text not null,
  markdown text not null,
  change_summary text,
  is_ai_assisted boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.article_contributors (
  topic_id uuid not null references public.curriculum_topics(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  contribution_type text not null default 'edit',
  first_contribution_at timestamptz not null default now(),
  last_contribution_at timestamptz not null default now(),
  contribution_count integer not null default 1,
  primary key(topic_id, user_id)
);

create table if not exists public.practice_problems (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.curriculum_topics(id) on delete cascade,
  question_markdown text not null,
  solution_markdown text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.change_proposals (
  id uuid primary key default gen_random_uuid(),
  proposer_id uuid not null references public.user_profiles(id),
  reviewer_id uuid references public.user_profiles(id),
  chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  topic_id uuid references public.curriculum_topics(id) on delete set null,
  target_type text not null check (target_type in ('article', 'chapter', 'subject', 'group', 'class', 'problem')),
  action_type proposal_action not null,
  reason text,
  proposed_payload jsonb not null,
  status proposal_status not null default 'pending',
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.reputation_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  actor_id uuid references public.user_profiles(id),
  delta integer not null,
  reason text not null,
  source_table text,
  source_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_interactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user_profiles(id),
  interaction_type text not null check (interaction_type in ('generate_article', 'review_article', 'recommend_topic', 'solve_problem')),
  input_payload jsonb not null,
  output_payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.user_profiles(id),
  action text not null,
  target_table text,
  target_id uuid,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.product_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user_profiles(id) on delete set null,
  reporter_name text,
  reporter_email text,
  title text not null,
  details text not null,
  suggestion_type suggestion_type not null default 'feature',
  status suggestion_status not null default 'open',
  priority smallint not null default 3 check (priority between 1 and 5),
  admin_note text,
  reviewed_by uuid references public.user_profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_chapters_subject_id on public.curriculum_chapters(subject_id);
create index if not exists idx_subjects_group_id on public.curriculum_subjects(group_id);
create index if not exists idx_groups_class_id on public.curriculum_groups(class_id);
create index if not exists idx_topics_chapter_id on public.curriculum_topics(chapter_id);
create index if not exists idx_proposals_status_topic on public.change_proposals(status, topic_id);
create index if not exists idx_proposals_status_chapter on public.change_proposals(status, chapter_id);
create index if not exists idx_reputation_events_user on public.reputation_events(user_id);
create index if not exists idx_article_revisions_topic on public.article_revisions(topic_id, created_at desc);
create index if not exists idx_practice_problems_topic_id on public.practice_problems(topic_id);
create index if not exists idx_product_suggestions_status_created on public.product_suggestions(status, created_at desc);
create index if not exists idx_product_suggestions_user on public.product_suggestions(user_id, created_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles(id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists trg_user_profiles_touch on public.user_profiles;
create trigger trg_user_profiles_touch
  before update on public.user_profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_topics_touch on public.curriculum_topics;
create trigger trg_topics_touch
  before update on public.curriculum_topics
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_problems_touch on public.practice_problems;
create trigger trg_problems_touch
  before update on public.practice_problems
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_product_suggestions_touch on public.product_suggestions;
create trigger trg_product_suggestions_touch
  before update on public.product_suggestions
  for each row execute function public.touch_updated_at();

create or replace function public.is_admin(p_user uuid)
returns boolean
language sql
stable
as $$
  select exists(
    select 1
    from public.user_profiles up
    where up.id = p_user
      and up.role in ('admin', 'moderator')
  );
$$;

create or replace function public.can_direct_edit(p_user uuid)
returns boolean
language sql
stable
as $$
  with threshold as (
    select value
    from public.reputation_policy
    where key = 'direct_edit_min'
  )
  select exists(
    select 1
    from public.user_profiles up, threshold
    where up.id = p_user
      and (
        up.role in ('trusted_editor', 'moderator', 'admin')
        or up.reputation >= threshold.value
      )
  );
$$;

create or replace function public.can_review_proposal(p_user uuid)
returns boolean
language sql
stable
as $$
  with threshold as (
    select value
    from public.reputation_policy
    where key = 'proposal_review_min'
  )
  select exists(
    select 1
    from public.user_profiles up, threshold
    where up.id = p_user
      and (
        up.role in ('trusted_editor', 'moderator', 'admin')
        or up.reputation >= threshold.value
      )
  );
$$;

create or replace function public.add_reputation(
  p_user uuid,
  p_actor uuid,
  p_delta integer,
  p_reason text,
  p_source_table text default null,
  p_source_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.user_profiles
  set reputation = greatest(0, reputation + p_delta)
  where id = p_user;

  insert into public.reputation_events(user_id, actor_id, delta, reason, source_table, source_id)
  values (p_user, p_actor, p_delta, p_reason, p_source_table, p_source_id);
end;
$$;

create or replace function public.register_contributor(
  p_topic uuid,
  p_user uuid,
  p_kind text default 'edit'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.article_contributors(topic_id, user_id, contribution_type)
  values (p_topic, p_user, p_kind)
  on conflict (topic_id, user_id)
  do update set
    contribution_count = public.article_contributors.contribution_count + 1,
    last_contribution_at = now();
end;
$$;

create or replace function public.approve_article_proposal(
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
  v_topic_id uuid;
  v_reward integer;
begin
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
    and target_type = 'article'
  for update;

  if not found then
    raise exception 'Pending article proposal not found';
  end if;

  v_topic_id := coalesce(
    (v_proposal.proposed_payload ->> 'topic_id')::uuid,
    v_proposal.topic_id,
    (
      select ct.id
      from public.curriculum_topics ct
      where ct.chapter_id = v_proposal.chapter_id
      order by ct.topic_no asc
      limit 1
    )
  );

  if v_topic_id is null then
    raise exception 'No target topic found for article proposal';
  end if;

  if v_proposal.action_type in ('create', 'edit', 'ai_review_update') then
    update public.curriculum_topics
    set
      title = coalesce(nullif(v_proposal.proposed_payload ->> 'title', ''), title),
      body_markdown = coalesce(v_proposal.proposed_payload ->> 'markdown', body_markdown, ''),
      updated_at = now()
    where id = v_topic_id;

    insert into public.article_revisions(topic_id, editor_id, title, markdown, change_summary, is_ai_assisted)
    select
      ct.id,
      v_proposal.proposer_id,
      ct.title,
      coalesce(ct.body_markdown, ''),
      coalesce(v_proposal.reason, 'Article updated from approved proposal'),
      coalesce((v_proposal.proposed_payload ->> 'is_ai_assisted')::boolean, false)
    from public.curriculum_topics ct
    where ct.id = v_topic_id;

    perform public.register_contributor(
      v_topic_id,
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
    set
      body_markdown = null,
      updated_at = now()
    where id = v_topic_id;

    select value into v_reward from public.reputation_policy where key = 'reward_article_delete';
    perform public.add_reputation(v_proposal.proposer_id, v_actor, coalesce(v_reward, 15), 'Approved article removal', 'change_proposals', v_proposal.id);

  elsif v_proposal.action_type = 'curriculum_edit' then
    if v_proposal.target_type = 'topic' then
      if v_proposal.topic_id is not null then
        -- Edit existing topic
        update public.curriculum_topics
        set
          title = coalesce(v_proposal.proposed_payload ->> 'title', title),
          slug = coalesce(v_proposal.proposed_payload ->> 'slug', slug),
          summary = coalesce(v_proposal.proposed_payload ->> 'summary', summary),
          topic_no = coalesce((v_proposal.proposed_payload ->> 'topic_no')::integer, topic_no),
          updated_at = now()
        where id = v_proposal.topic_id;
        
        v_topic_id := v_proposal.topic_id;

        perform public.add_reputation(
          v_proposal.proposer_id,
          v_actor,
          12,
          'Approved topic update',
          'curriculum_topics',
          v_topic_id
        );
      else
        -- Create new topic
        insert into public.curriculum_topics (chapter_id, slug, title, topic_no, summary)
        values (
          v_proposal.chapter_id,
          v_proposal.proposed_payload ->> 'slug',
          v_proposal.proposed_payload ->> 'title',
          (v_proposal.proposed_payload ->> 'topic_no')::integer,
          v_proposal.proposed_payload ->> 'summary'
        )
        returning id into v_topic_id;

        perform public.add_reputation(
          v_proposal.proposer_id,
          v_actor,
          30,
          'Approved new topic creation',
          'curriculum_topics',
          v_topic_id
        );
      end if;
    else
      raise exception 'Curriculum edit for target % not yet supported in auto-approval', v_proposal.target_type;
    end if;

  elsif v_proposal.action_type = 'curriculum_delete' then
    if v_proposal.target_type = 'topic' then
      delete from public.curriculum_topics where id = v_proposal.topic_id;
      
      perform public.add_reputation(
        v_proposal.proposer_id,
        v_actor,
        15,
        'Approved topic removal',
        'change_proposals',
        v_proposal.id
      );
    else
      raise exception 'Curriculum delete for target % not yet supported', v_proposal.target_type;
    end if;

  else
    raise exception 'Unsupported proposal action %', v_proposal.action_type;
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

  return v_topic_id;
end;
$$;

create or replace function public.reject_article_proposal(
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
    and status = 'pending'
    and target_type = 'article';

  if not found then
    raise exception 'Pending article proposal not found';
  end if;
end;
$$;

alter table public.user_profiles enable row level security;
alter table public.reputation_policy enable row level security;
alter table public.curriculum_classes enable row level security;
alter table public.curriculum_groups enable row level security;
alter table public.curriculum_subjects enable row level security;
alter table public.curriculum_chapters enable row level security;
alter table public.curriculum_topics enable row level security;
alter table public.article_revisions enable row level security;
alter table public.article_contributors enable row level security;
alter table public.practice_problems enable row level security;
alter table public.change_proposals enable row level security;
alter table public.reputation_events enable row level security;
alter table public.ai_interactions enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.product_suggestions enable row level security;

drop policy if exists profiles_select on public.user_profiles;
create policy profiles_select on public.user_profiles
  for select using (true);

drop policy if exists profiles_update_self_or_admin on public.user_profiles;
create policy profiles_update_self_or_admin on public.user_profiles
  for update using (auth.uid() = id or public.is_admin(auth.uid()))
  with check (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists policy_public_read_reputation_policy on public.reputation_policy;
create policy policy_public_read_reputation_policy on public.reputation_policy
  for select using (true);

drop policy if exists policy_admin_mutate_reputation_policy on public.reputation_policy;
create policy policy_admin_mutate_reputation_policy on public.reputation_policy
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['curriculum_classes', 'curriculum_groups', 'curriculum_subjects', 'curriculum_chapters', 'curriculum_topics']
  LOOP
    EXECUTE format('drop policy if exists %I_public_read on public.%I', tbl, tbl);
    EXECUTE format('create policy %I_public_read on public.%I for select using (true)', tbl, tbl);
    EXECUTE format('drop policy if exists %I_admin_write on public.%I', tbl, tbl);
    EXECUTE format('create policy %I_admin_write on public.%I for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()))', tbl, tbl);
  END LOOP;
END $$;

drop policy if exists curriculum_topics_direct_editor_update on public.curriculum_topics;
create policy curriculum_topics_direct_editor_update on public.curriculum_topics
  for update
  using (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())))
  with check (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())));

drop policy if exists revisions_public_read on public.article_revisions;
create policy revisions_public_read on public.article_revisions
  for select using (true);

drop policy if exists revisions_editor_insert on public.article_revisions;
create policy revisions_editor_insert on public.article_revisions
  for insert with check (
    auth.uid() is not null and (
      public.can_direct_edit(auth.uid())
      or public.is_admin(auth.uid())
      or auth.uid() = editor_id
    )
  );

drop policy if exists contributors_public_read on public.article_contributors;
create policy contributors_public_read on public.article_contributors
  for select using (true);

drop policy if exists contributors_admin_write on public.article_contributors;
create policy contributors_admin_write on public.article_contributors
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists problems_public_read on public.practice_problems;
create policy problems_public_read on public.practice_problems
  for select using (true);

drop policy if exists problems_write on public.practice_problems;
create policy problems_write on public.practice_problems
  for all using (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())))
  with check (auth.uid() is not null and (public.can_direct_edit(auth.uid()) or public.is_admin(auth.uid())));

drop policy if exists proposals_public_read on public.change_proposals;
create policy proposals_public_read on public.change_proposals
  for select using (true);

drop policy if exists proposals_authenticated_insert on public.change_proposals;
create policy proposals_authenticated_insert on public.change_proposals
  for insert with check (auth.uid() = proposer_id);

drop policy if exists proposals_reviewer_update on public.change_proposals;
create policy proposals_reviewer_update on public.change_proposals
  for update using (public.can_review_proposal(auth.uid()) or public.is_admin(auth.uid()))
  with check (public.can_review_proposal(auth.uid()) or public.is_admin(auth.uid()));

drop policy if exists rep_events_self_or_admin_read on public.reputation_events;
create policy rep_events_self_or_admin_read on public.reputation_events
  for select using (auth.uid() = user_id or public.is_admin(auth.uid()));

drop policy if exists rep_events_admin_write on public.reputation_events;
create policy rep_events_admin_write on public.reputation_events
  for insert with check (public.is_admin(auth.uid()));

drop policy if exists ai_logs_self_or_admin_read on public.ai_interactions;
create policy ai_logs_self_or_admin_read on public.ai_interactions
  for select using (auth.uid() = user_id or public.is_admin(auth.uid()));

drop policy if exists ai_logs_authenticated_insert on public.ai_interactions;
create policy ai_logs_authenticated_insert on public.ai_interactions
  for insert with check (auth.uid() = user_id or auth.uid() is null);

drop policy if exists admin_logs_admin_only on public.admin_audit_logs;
create policy admin_logs_admin_only on public.admin_audit_logs
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists suggestions_insert_anyone on public.product_suggestions;
create policy suggestions_insert_anyone on public.product_suggestions
  for insert
  with check (
    (auth.uid() is null and user_id is null)
    or (auth.uid() is not null and (user_id = auth.uid() or user_id is null))
  );

drop policy if exists suggestions_select_open_board on public.product_suggestions;
create policy suggestions_select_open_board on public.product_suggestions
  for select
  using (
    status in ('open', 'in_review', 'planned', 'completed')
    or user_id = auth.uid()
    or public.is_admin(auth.uid())
  );

drop policy if exists suggestions_admin_manage on public.product_suggestions;
create policy suggestions_admin_manage on public.product_suggestions
  for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

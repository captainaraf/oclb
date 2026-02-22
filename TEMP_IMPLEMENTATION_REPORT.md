# OCLB Temporary Implementation Report

Generated on: 2026-02-20

## 1) What has been implemented

- Full project refactor from static curriculum file to Supabase-backed architecture.
- Google OAuth-only authentication (no email/password flow).
- Curriculum model moved to DB: `class -> group -> subject -> chapter -> topic`.
- Topic page workflow now supports:
  - article read
  - contributor list
  - pending proposal visibility
  - direct edit/publish (for high-reputation users)
  - proposal submission (for low-reputation users)
  - AI-assisted draft/review proposal submission
- Chapter page now lists chapter-wise topic index for navigation.
- AI endpoints integrated using Groq + GPT OSS 120B for:
  - article generation
  - article review/update drafting
  - problem solving
  - learning-topic recommendation
- Reputation system + event ledger + policy table.
- Admin panel for:
  - reviewing proposals
  - manually adjusting user reputation
  - changing user roles
  - reviewing product suggestions (feature/update/bug/content)
  - creating classes/groups/subjects/chapters/topics
- Public suggestion feature:
  - any user/visitor can submit product suggestions
  - supports feature/update/bug/content/other categories
  - admin can set status (`open`, `in_review`, `planned`, `completed`, `rejected`) and priority
  - planned/completed suggestions are shown on a public roadmap board
- Profile page for each user with:
  - current reputation
  - edit history
  - proposal history
  - personal product suggestion history (for authenticated users)
  - reputation event timeline
- Markdown + LaTeX rendering support (KaTeX).
- Mobile-first UI redesign.

## 2) Database schema and relationships

Main migration file: `supabase/migrations/202602200001_initial.sql`
All required schema (curriculum, topic content, reputation, proposals, AI logs, product suggestions, functions, and RLS) is consolidated into this single migration.

### Core entities

- `user_profiles` (1:1 with `auth.users`)
- `curriculum_classes`
- `curriculum_groups` (`class_id -> curriculum_classes.id`)
- `curriculum_subjects` (`group_id -> curriculum_groups.id`)
- `curriculum_chapters` (`subject_id -> curriculum_subjects.id`)
- `curriculum_topics` (`chapter_id -> curriculum_chapters.id`, plus content field `body_markdown`)
- `article_revisions` (`topic_id -> curriculum_topics.id`, `editor_id -> user_profiles.id`)
- `article_contributors` (composite key `topic_id + user_id`)
- `practice_problems` (`topic_id -> curriculum_topics.id`)
- `change_proposals` (`proposer_id`, optional `reviewer_id`, optional `chapter_id`, optional `topic_id`)
- `reputation_events` (`user_id`, optional `actor_id`)
- `reputation_policy` (thresholds and rewards)
- `ai_interactions` (logs AI usage)
- `admin_audit_logs`
- `product_suggestions` (new product-feedback/suggestion workflow)

### Key business functions (Postgres)

- `can_direct_edit(p_user)`
- `can_review_proposal(p_user)`
- `add_reputation(...)`
- `register_contributor(...)`
- `approve_article_proposal(...)`
- `reject_article_proposal(...)`

### RLS

RLS is enabled across domain tables.

- Public read for curriculum/article data.
- Authenticated insert for proposals (`proposer_id = auth.uid()`).
- Direct article mutation restricted by `can_direct_edit()` or admin role (applied on `curriculum_topics.body_markdown`).
- Reputation/admin mutation restricted to privileged users/functions.
- Suggestion policies:
  - anyone can submit suggestion rows
  - admins/moderators can review and update suggestion lifecycle
  - public board exposes only `planned` and `completed` items

## 3) Reputation system behavior

Configured in table `reputation_policy`.

- Direct publish threshold: `direct_edit_min`
- Review threshold: `proposal_review_min`
- Reward keys:
  - `reward_article_create`
  - `reward_article_edit`
  - `reward_article_delete`
  - `reward_mistake_report`
  - `reward_proposal_review`

Flow:
1. Low-reputation user proposes changes.
2. Qualified reviewer approves.
3. Proposal action is applied to article.
4. Proposer and reviewer are rewarded.
5. Event is recorded in `reputation_events`.

## 4) AI system design

Runtime utility: `lib/ai/groq.ts`

Endpoints:

- `app/api/ai/generate-article/route.ts`
- `app/api/ai/review-article/route.ts`
- `app/api/ai/solve-problem/route.ts`
- `app/api/ai/recommend-topic/route.ts`

Each endpoint logs usage into `ai_interactions`.

Model/config comes from `.env`:

- `GROQ_API_KEY`
- `GROQ_BASE_URL`
- `GROQ_MODEL` (default `openai/gpt-oss-120b`)

## 5) Curriculum seeding and alignment

Seed files:

- `supabase/seed/202602200002_curriculum_seed.sql`
- `supabase/seed/202602200003_content_seed.sql`

What was seeded:

- Classes: 6 to 12.
- Groups:
  - Classes 6-8: `General`
  - Classes 9-12: `Science`, `Humanities`, `Business Studies`
- Subjects seeded per class/group.
- Chapters scaffolded for all subjects.
- Topics scaffolded for chapters; physics chapters have refined topic names.
- Physics (Class 11/12 Science, 1st paper) seeded with specific chapter names.
- Sample starter article + sample problem seeded at topic level.

Important note:

- For many subjects, chapter names are scaffold placeholders (`Chapter 1..8`) to keep your requested hierarchy fully present in DB immediately.
- Detailed topic-level and subject-specific chapter refinement is expected from contributors/admin over time.

## 6) Pages and feature map

- `/` home dashboard + stats
- `/browse` curriculum tree
- `/browse/[classSlug]/[groupSlug]/[subjectSlug]` subject chapters + topic listings
- `/chapter/[chapterSlug]` chapter overview with topic index
- `/topic/[topicSlug]` article, contributors, proposals, AI assist, contribution form, practice problems
- `/problem-solver` AI step-by-step solver
- `/recommend-topic` AI topic recommendation
- `/suggest` public suggestion submission + roadmap board
- `/profile` user profile/reputation/history
- `/admin` moderation + management panel
- `/auth/signin` Google login page
- `/auth/callback` OAuth callback handler

## 7) Environment/config files

- `.env.example` created with all required variables.
- Runtime config helpers in `lib/env.ts`.

## 8) Web research references used

I used web references to align class/group/subject structuring with NCTB textbook lists and curriculum framework context:

1. NCTB all textbook list index (class-wise links):
   - https://nctb.gov.bd/site/page/6f2514dd-f79f-4811-8b8e-d7cb17ca58ec/-
2. NCTB class 6 textbook page:
   - https://nctb.gov.bd/site/page/6960af57-d014-4916-9db4-d67f58a2db0d/-
3. NCTB class 7 textbook page:
   - https://nctb.gov.bd/site/page/b43ec6f2-9d6f-4948-a9ca-8df93f18f6b6/-
4. NCTB class 8 textbook page:
   - https://nctb.gov.bd/site/page/f6ec4d3f-4297-4195-8f8b-b26da49f2ef4/-
5. NCTB class 9-10 textbook page:
   - https://nctb.gov.bd/site/page/f2bd2466-fd7a-48f3-99f3-83ef8f489f7d/-
6. NCTB class XI-XII textbook page:
   - https://nctb.gov.bd/site/page/7fba1105-dc0f-4bcf-8c6f-e75f9655a4f4/-
7. National Curriculum 2012 framework PDF (secondary/higher-secondary grouping context):
   - https://shed.portal.gov.bd/sites/default/files/files/shed.portal.gov.bd/page/e2fba57c_5f32_4042_a660_4e87966f7636/National%20Curriculum%202012%20English.pdf

## 9) Operational runbook

1. Configure `.env.local` from `.env.example`.
2. Run SQL files in Supabase (migration then seed files).
3. Enable Google provider and callback URL.
4. Start app with `npm run dev`.
5. First admin bootstrap: manually set your user role to `admin` in `user_profiles`.

SQL order now:
1. `supabase/migrations/202602200001_initial.sql`
2. `supabase/seed/202602200002_curriculum_seed.sql`
3. `supabase/seed/202602200003_content_seed.sql`

## 10) Remaining extension work (optional next)

- Rich chapter-by-chapter official naming import for all subjects.
- Advanced moderation queue filters and diff view.
- Notification system for proposal decisions.
- Version diff UI between article revisions.
- Multi-language rendering controls (Bangla-first/English-first modes).

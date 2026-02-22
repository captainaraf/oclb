export type UserRole = 'student' | 'trusted_editor' | 'moderator' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  reputation: number;
  role: UserRole;
  bio: string | null;
}

export interface CurriculumClass {
  id: string;
  slug: string;
  title: string;
  grade_level: number;
  sort_order: number;
}

export interface CurriculumGroup {
  id: string;
  class_id: string;
  slug: string;
  title: string;
  sort_order: number;
}

export interface CurriculumSubject {
  id: string;
  group_id: string;
  slug: string;
  title: string;
  sort_order: number;
}

export interface CurriculumChapter {
  id: string;
  subject_id: string;
  slug: string;
  title: string;
  chapter_no: number;
  summary: string | null;
}

export interface CurriculumTopic {
  id: string;
  chapter_id: string;
  slug: string;
  title: string;
  topic_no: number;
  summary: string | null;
}

export interface Article {
  id: string;
  title: string;
  markdown: string;
}

export interface ChangeProposal {
  id: string;
  proposer_id: string;
  reviewer_id: string | null;
  chapter_id: string | null;
  topic_id: string | null;
  target_type: 'article' | 'chapter' | 'subject' | 'group' | 'class' | 'problem';
  action_type: 'create' | 'edit' | 'delete' | 'mistake_report' | 'ai_generate' | 'ai_review_update' | 'curriculum_edit';
  reason: string | null;
  proposed_payload: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected';
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

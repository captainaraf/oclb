import Link from 'next/link';
import { notFound } from 'next/navigation';
import MarkdownArticle from '@/components/MarkdownArticle';
import ArticleEditorPanel from '@/components/ArticleEditorPanel';
import AiAssistPanel from '@/components/AiAssistPanel';
import ProposalList from '@/components/ProposalList';
import ProblemList from '@/components/ProblemList';
import TopicManagementPanel from '@/components/TopicManagementPanel';
import { getCurrentUserAndProfile, getTopicBundle, userCanDirectEdit, userCanReviewProposals } from '@/lib/data';

interface Props {
  params: Promise<{ topicSlug: string }>;
}

interface PathClass {
  slug: string;
  title: string;
}

interface PathGroup {
  slug: string;
  title: string;
  class: PathClass | PathClass[];
}

interface PathSubject {
  slug: string;
  title: string;
  group: PathGroup | PathGroup[];
}

interface PathChapter {
  slug: string;
  title: string;
  chapter_no: number;
  subject: PathSubject | PathSubject[];
}

interface TopicData {
  id: string;
  slug: string;
  title: string;
  topic_no: number;
  summary: string | null;
  chapter: PathChapter | PathChapter[];
}

interface ArticleData {
  id: string;
  title: string;
  markdown: string;
}

interface ContributorUser {
  id: string;
  full_name: string | null;
  reputation: number;
  role: string;
}

interface ContributorEntry {
  topic_id: string;
  contribution_count: number;
  user: ContributorUser | ContributorUser[];
}

interface ProposalEntry {
  id: string;
  action_type: string;
  reason: string | null;
  created_at: string;
  proposer: {
    full_name: string | null;
    reputation: number;
    role: string;
  };
}

interface ProblemEntry {
  id: string;
  question_markdown: string;
  solution_markdown: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface TopicBundle {
  topic: TopicData;
  article: ArticleData | null;
  problems: ProblemEntry[];
  proposals: ProposalEntry[];
  contributors: ContributorEntry[];
}

export default async function TopicPage({ params }: Props) {
  const { topicSlug } = await params;
  const bundle = (await getTopicBundle(topicSlug)) as TopicBundle | null;

  if (!bundle) return notFound();

  const { topic, article, problems, proposals, contributors } = bundle;
  const chapter = Array.isArray(topic.chapter) ? topic.chapter[0] : topic.chapter;
  const subject = Array.isArray(chapter.subject) ? chapter.subject[0] : chapter.subject;
  const group = Array.isArray(subject.group) ? subject.group[0] : subject.group;
  const cls = Array.isArray(group.class) ? group.class[0] : group.class;

  const { user } = await getCurrentUserAndProfile();
  const canDirectEdit = user ? await userCanDirectEdit(user.id) : false;
  const canReview = user ? await userCanReviewProposals(user.id) : false;

  return (
    <div className="page-wrap">
      <div className="breadcrumbs">
        <Link href="/browse">Browse</Link>
        <span>›</span>
        <Link href={`/browse/${cls.slug}/${group.slug}/${subject.slug}`}>{subject.title}</Link>
        <span>›</span>
        <Link href={`/chapter/${chapter.slug}`}>{chapter.title}</Link>
        <span>›</span>
        <span>{topic.title}</span>
      </div>

      <h1>
        Topic {topic.topic_no}: {topic.title}
      </h1>
      <p className="muted">
        {cls.title} • {group.title} • {subject.title} • Chapter {chapter.chapter_no}: {chapter.title}
      </p>

      <section className="card">
        {article ? (
          <>
            <h2>{article.title}</h2>
            <MarkdownArticle markdown={article.markdown} />
          </>
        ) : (
          <>
            <h2>No topic content yet</h2>
            <p className="muted">Create the first content manually or generate a draft using AI.</p>
          </>
        )}
      </section>

      <section className="card">
        <h3>Contributors</h3>
        {contributors.length === 0 ? (
          <p className="muted">No contributors recorded yet.</p>
        ) : (
          <ul>
            {contributors.map((entry) => {
              const userData = Array.isArray(entry.user) ? entry.user[0] : entry.user;
              return (
                <li key={`${entry.topic_id}-${userData?.id ?? 'unknown'}`}>
                  {userData?.full_name ?? 'Contributor'} • {userData?.role ?? 'student'} • Reputation {userData?.reputation ?? 0} •
                  Contributions {entry.contribution_count}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ProposalList topicSlug={topicSlug} proposals={proposals} canReview={canReview} />

      <AiAssistPanel
        topicId={topic.id}
        topicSlug={topicSlug}
        topicTitle={topic.title}
        chapterTitle={chapter.title}
        subjectTitle={subject.title}
        hasArticle={Boolean(article)}
        articleMarkdown={article?.markdown}
        isAuthenticated={Boolean(user)}
      />

      <TopicManagementPanel
        topicId={topic.id}
        topicSlug={topicSlug}
        chapterSlug={chapter.slug}
        topicNo={topic.topic_no}
        title={topic.title}
        summary={topic.summary}
        canDirectEdit={canDirectEdit}
        isAuthenticated={Boolean(user)}
      />

      <ArticleEditorPanel
        topicId={topic.id}
        topicSlug={topicSlug}
        hasArticle={Boolean(article)}
        initialMarkdown={article?.markdown}
        canDirectEdit={canDirectEdit}
        isAuthenticated={Boolean(user)}
      />

      <ProblemList problems={problems} />
    </div>
  );
}

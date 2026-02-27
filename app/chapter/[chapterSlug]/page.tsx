import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getChapterWithTopics, getCurrentUserAndProfile, userCanDirectEdit } from '@/lib/data';
import CurriculumManagementPanel from '@/components/CurriculumManagementPanel';

interface Props {
  params: Promise<{ chapterSlug: string }>;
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

interface TopicEntry {
  id: string;
  slug: string;
  title: string;
  topic_no: number;
  summary: string | null;
}

interface ChapterBundle {
  id: string;
  slug: string;
  title: string;
  chapter_no: number;
  summary: string | null;
  topics: TopicEntry[];
  subject: PathSubject | PathSubject[];
}

export default async function ChapterPage({ params }: Props) {
  const { chapterSlug } = await params;
  const chapter = (await getChapterWithTopics(chapterSlug)) as ChapterBundle | null;

  if (!chapter) return notFound();

  const subject = Array.isArray(chapter.subject) ? chapter.subject[0] : chapter.subject;
  const group = Array.isArray(subject.group) ? subject.group[0] : subject.group;
  const cls = Array.isArray(group.class) ? group.class[0] : group.class;
  const { user } = await getCurrentUserAndProfile();
  const isAuthenticated = !!user;
  const canDirectEdit = user ? await userCanDirectEdit(user.id) : false;

  return (
    <div className="page-wrap">
      <div className="breadcrumbs">
        <Link href="/browse">Browse</Link>
        <span>›</span>
        <Link href={`/browse/${cls.slug}/${group.slug}/${subject.slug}`}>{subject.title}</Link>
        <span>›</span>
        <span>{chapter.title}</span>
      </div>

      <h1>
        Chapter {chapter.chapter_no}: {chapter.title}
      </h1>
      <p className="muted">
        {cls.title} • {group.title} • {subject.title}
      </p>

      {chapter.summary && <p className="muted">{chapter.summary}</p>}

      <section className="card">
        <div className="card-head" style={{ marginBottom: '14px' }}>
          <h2>Topics</h2>
        </div>

        <CurriculumManagementPanel
          targetType="topic"
          mode="create"
          parentId={chapter.id}
          parentIdField="chapter_id"
          redirectUrl={`/chapter/${chapter.slug}`}
          canDirectEdit={canDirectEdit}
          isAuthenticated={isAuthenticated}
          initialData={{
            title: '',
            slug: '',
            topic_no: chapter.topics.length + 1,
            summary: ''
          }}
        />

        {chapter.topics.length === 0 ? (
          <p className="muted">No topics added yet for this chapter.</p>
        ) : (
          <ul>
            {chapter.topics.map((topic) => (
              <li key={topic.id}>
                <Link href={`/topic/${topic.slug}`}>
                  Topic {topic.topic_no}: {topic.title}
                </Link>
                {topic.summary && <span className="muted-inline"> — {topic.summary}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <CurriculumManagementPanel
        targetId={chapter.id}
        targetType="chapter"
        mode="edit"
        redirectUrl={`/browse/${cls.slug}/${group.slug}/${subject.slug}`}
        canDirectEdit={canDirectEdit}
        isAuthenticated={isAuthenticated}
        initialData={{
          title: chapter.title,
          slug: chapter.slug,
          chapter_no: chapter.chapter_no,
          summary: chapter.summary
        }}
      />
    </div>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSubjectBySlugs } from '@/lib/data';

interface Props {
  params: Promise<{ classSlug: string; groupSlug: string; subjectSlug: string }>;
}

interface SubjectChapter {
  id: string;
  slug: string;
  title: string;
  chapter_no: number;
  topics: {
    id: string;
    slug: string;
    title: string;
    topic_no: number;
  }[];
}

interface SubjectClass {
  id: string;
  slug: string;
  title: string;
  grade_level: number;
}

interface SubjectGroup {
  id: string;
  slug: string;
  title: string;
  class: SubjectClass | SubjectClass[];
}

interface SubjectResponse {
  id: string;
  slug: string;
  title: string;
  chapters: SubjectChapter[];
  group: SubjectGroup | SubjectGroup[];
}

export default async function SubjectPage({ params }: Props) {
  const { classSlug, groupSlug, subjectSlug } = await params;
  const subject = (await getSubjectBySlugs(classSlug, groupSlug, subjectSlug)) as SubjectResponse | null;

  if (!subject) return notFound();

  const group = Array.isArray(subject.group) ? subject.group[0] : subject.group;
  const cls = Array.isArray(group?.class) ? group.class[0] : group?.class;

  return (
    <div className="page-wrap">
      <div className="breadcrumbs">
        <Link href="/browse">Browse</Link>
        <span>›</span>
        <span>{cls?.title}</span>
        <span>›</span>
        <span>{group?.title}</span>
        <span>›</span>
        <span>{subject.title}</span>
      </div>

      <h1>{subject.title}</h1>
      <p className="muted">
        {cls?.title} • {group?.title} • {subject.chapters.length} chapters •{' '}
        {subject.chapters.reduce((acc, chapter) => acc + chapter.topics.length, 0)} topics
      </p>

      <section className="card">
        <h2>Chapters And Topics</h2>
        {subject.chapters.map((chapter) => (
          <div key={chapter.id} style={{ marginBottom: 16 }}>
            <p>
              <Link href={`/chapter/${chapter.slug}`}>
                <strong>
                  Chapter {chapter.chapter_no}: {chapter.title}
                </strong>
              </Link>
            </p>
            {chapter.topics.length === 0 ? (
              <p className="muted">No topics added yet.</p>
            ) : (
              <ul>
                {chapter.topics.map((topic) => (
                  <li key={topic.id}>
                    <Link href={`/topic/${topic.slug}`}>
                      Topic {topic.topic_no}: {topic.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

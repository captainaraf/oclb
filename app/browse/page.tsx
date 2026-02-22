import Link from 'next/link';
import { getCurriculumTree } from '@/lib/data';

interface BrowseChapter {
  id: string;
  topics: { id: string }[];
}

interface BrowseSubject {
  id: string;
  title: string;
  slug: string;
  chapters: BrowseChapter[];
}

interface BrowseGroup {
  id: string;
  title: string;
  slug: string;
  subjects: BrowseSubject[];
}

interface BrowseClass {
  id: string;
  title: string;
  slug: string;
  groups: BrowseGroup[];
}

export default async function BrowsePage() {
  const tree = (await getCurriculumTree()) as BrowseClass[];

  return (
    <div className="page-wrap">
      <h1>Browse Curriculum</h1>
      <p className="muted">Class → Group → Subject → Chapter → Topic</p>

      {tree.map((cls) => (
        <section key={cls.id} className="card">
          <h2>{cls.title}</h2>
          <div className="browse-grid">
            {cls.groups.map((group) => (
              <article key={group.id} className="card-sub">
                <h3>{group.title}</h3>
                <ul>
                  {group.subjects.map((subject) => (
                    <li key={subject.id}>
                      <Link href={`/browse/${cls.slug}/${group.slug}/${subject.slug}`}>{subject.title}</Link>
                      <span className="muted-inline">
                        {' '}
                        {subject.chapters.length} chapters,{' '}
                        {subject.chapters.reduce((acc, chapter) => acc + chapter.topics.length, 0)} topics
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

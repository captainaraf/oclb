import Link from 'next/link';
import { getCurriculumTree, getCurrentUserAndProfile, userCanDirectEdit } from '@/lib/data';
import CurriculumManagementPanel from '@/components/CurriculumManagementPanel';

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
  const { user } = await getCurrentUserAndProfile();
  const isAuthenticated = !!user;
  const canDirectEdit = user ? await userCanDirectEdit(user.id) : false;

  return (
    <div className="page-wrap">
      <h1>Browse Curriculum</h1>
      <p className="muted">Class → Group → Subject → Chapter → Topic</p>

      {tree.map((cls) => (
        <section key={cls.id} className="card">
          <h2>{cls.title}</h2>
          <CurriculumManagementPanel
            targetType="group"
            mode="create"
            parentId={cls.id}
            parentIdField="class_id"
            redirectUrl="/browse"
            canDirectEdit={canDirectEdit}
            isAuthenticated={isAuthenticated}
            initialData={{
              title: '',
              slug: '',
              sort_order: cls.groups.length + 1
            }}
          />
          <div className="browse-grid">
            {cls.groups.map((group) => (
              <article key={group.id} className="card-sub">
                <div className="card-head" style={{ marginBottom: '8px' }}>
                  <h3>{group.title}</h3>
                </div>

                <CurriculumManagementPanel
                  targetType="subject"
                  mode="create"
                  parentId={group.id}
                  parentIdField="group_id"
                  redirectUrl="/browse"
                  canDirectEdit={canDirectEdit}
                  isAuthenticated={isAuthenticated}
                  initialData={{
                    title: '',
                    slug: '',
                    sort_order: group.subjects.length + 1
                  }}
                />

                <CurriculumManagementPanel
                  targetId={group.id}
                  targetType="group"
                  mode="edit"
                  redirectUrl="/browse"
                  canDirectEdit={canDirectEdit}
                  isAuthenticated={isAuthenticated}
                  initialData={{
                    title: group.title,
                    slug: group.slug,
                    sort_order: (group as any).sort_order
                  }}
                />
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

import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface Props {
  searchParams: Promise<{ q?: string }>;
}

interface ChapterMatch {
  id: string;
  slug: string;
  title: string;
  chapter_no: number;
}

interface TopicMatch {
  id: string;
  slug: string;
  title: string;
  topic_no: number;
  chapter: { slug: string; title: string } | { slug: string; title: string }[] | null;
}

interface ArticleMatch {
  id: string;
  title: string;
  slug: string;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '' } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const rawQuery = q.trim();
  let subjectMatches: any[] = [];
  let chapterMatches: any[] = [];
  let topicMatches: any[] = [];
  let articleMatches: any[] = [];

  if (rawQuery) {
    // Basic "Class X" parsing
    const classMatch = rawQuery.match(/(?:class|grade)\s*(\d+)/i);
    const gradeLevel = classMatch ? parseInt(classMatch[1], 10) : null;
    const cleanQuery = rawQuery
      .replace(/(?:class|grade)\s*\d+/i, '')
      .trim() || rawQuery;

    const [subjectRes, chapterRes, topicRes, articleRes] = await Promise.all([
      supabase
        .from('curriculum_subjects')
        .select(`
          id, slug, title,
          group:curriculum_groups!inner(
            slug,
            class:curriculum_classes!inner(slug, title, grade_level)
          )
        `)
        .ilike('title', `%${cleanQuery}%`)
        .returns<any[]>(),
      supabase
        .from('curriculum_chapters')
        .select(`
          id, slug, title, chapter_no,
          subject:curriculum_subjects!inner(
            slug, title,
            group:curriculum_groups!inner(
              slug,
              class:curriculum_classes!inner(slug, title, grade_level)
            )
          )
        `)
        .ilike('title', `%${cleanQuery}%`)
        .limit(30),
      supabase
        .from('curriculum_topics')
        .select(`
          id, slug, title, topic_no,
          chapter:curriculum_chapters!inner(
            slug, title,
            subject:curriculum_subjects!inner(
              slug, title,
              group:curriculum_groups!inner(
                slug,
                class:curriculum_classes!inner(slug, title, grade_level)
              )
            )
          )
        `)
        .ilike('title', `%${cleanQuery}%`)
        .limit(40),
      supabase
        .from('curriculum_topics')
        .select(`
          id, slug, title,
          chapter:curriculum_chapters!inner(
            slug, title,
            subject:curriculum_subjects!inner(
              slug, title,
              group:curriculum_groups!inner(
                slug,
                class:curriculum_classes!inner(slug, title, grade_level)
              )
            )
          )
        `)
        .or(`title.ilike.%${cleanQuery}%,body_markdown.ilike.%${cleanQuery}%`)
        .not('body_markdown', 'is', null)
        .limit(30),
    ]);

    // Client side filtering for Grade Level if specified
    const filterByGrade = (results: any[]) => {
      if (!gradeLevel) return results;
      return results.filter(row => {
        // Dig into different paths depending on entity
        const cls = findClassInfo(row);
        return cls?.grade_level === gradeLevel;
      });
    };

    subjectMatches = filterByGrade(subjectRes.data ?? []);
    chapterMatches = filterByGrade(chapterRes.data ?? []);
    topicMatches = filterByGrade(topicRes.data ?? []);
    articleMatches = filterByGrade(articleRes.data ?? []);
  }

  return (
    <div className="page-wrap">
      <section className="card">
        <h1>Search Knowledge Base</h1>
        <form action="/search" method="GET" className="inline-form" style={{ marginTop: 10 }}>
          <input
            name="q"
            defaultValue={rawQuery}
            placeholder="e.g. 'Class 12 Physics' or 'Mechanics'"
            autoFocus
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </section>

      {!rawQuery && (
        <section className="card">
          <p className="muted">Enter a keyword or class name to search across the entire curriculum.</p>
        </section>
      )}

      {rawQuery && (
        <div className="search-results page-wrap">
          {/* Subjects */}
          <section className="card">
            <h2>Subjects</h2>
            {subjectMatches.length === 0 ? (
              <p className="muted">No subject matches.</p>
            ) : (
              <div className="browse-grid">
                {subjectMatches.map((subject) => {
                  const info = getHierarchy(subject, 'subject');
                  return (
                    <Link key={subject.id} href={info.link} className="card-sub">
                      <div className="pill neutral" style={{ marginBottom: 6 }}>{info.classTitle}</div>
                      <strong>{subject.title}</strong>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Chapters */}
          <section className="card">
            <h2>Chapters</h2>
            {chapterMatches.length === 0 ? (
              <p className="muted">No chapter matches.</p>
            ) : (
              <ul className="ordered">
                {chapterMatches.map((ch) => {
                  const info = getHierarchy(ch, 'chapter');
                  return (
                    <li key={ch.id} style={{ marginBottom: 12 }}>
                      <div className="muted-inline small" style={{ marginBottom: 2 }}>
                        {info.classTitle} <span style={{ opacity: 0.5 }}>›</span> {info.subjectTitle}
                      </div>
                      <Link href={info.link} style={{ fontSize: '1.1rem' }}>
                        <strong>Chapter {ch.chapter_no}: {ch.title}</strong>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Topics */}
          <section className="card">
            <h2>Topics & Articles</h2>
            {topicMatches.length === 0 && articleMatches.length === 0 ? (
              <p className="muted">No topic or content matches.</p>
            ) : (
              <ul className="ordered">
                {[...topicMatches, ...articleMatches].reduce((acc: any[], curr) => {
                  if (!acc.find(i => i.id === curr.id)) acc.push(curr);
                  return acc;
                }, []).map((t) => {
                  const info = getHierarchy(t, 'topic');
                  return (
                    <li key={t.id} style={{ marginBottom: 16 }}>
                      <div className="muted-inline small" style={{ marginBottom: 2 }}>
                        {info.classTitle} <span style={{ opacity: 0.5 }}>›</span> {info.subjectTitle} <span style={{ opacity: 0.5 }}>›</span> {info.chapterTitle}
                      </div>
                      <Link href={info.link} style={{ fontSize: '1.1rem' }}>
                        <strong>{t.title}</strong>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function findClassInfo(row: any) {
  if (row.group?.class) return row.group.class;
  if (row.subject?.group?.class) return row.subject.group.class;
  if (row.chapter?.subject?.group?.class) return row.chapter.subject.group.class;
  return null;
}

function getHierarchy(row: any, type: 'subject' | 'chapter' | 'topic') {
  let classTitle = '';
  let subjectTitle = '';
  let chapterTitle = '';
  let link = '';

  if (type === 'subject') {
    const group = row.group;
    const cls = group?.class;
    classTitle = cls?.title || 'Unknown Class';
    subjectTitle = row.title;
    link = `/browse/${cls?.slug || '#'}/${group?.slug || '#'}/${row.slug}`;
  } else if (type === 'chapter') {
    const subject = row.subject;
    const group = subject?.group;
    const cls = group?.class;
    classTitle = cls?.title || 'Unknown Class';
    subjectTitle = subject?.title || 'Unknown Subject';
    chapterTitle = row.title;
    link = `/chapter/${row.slug}`;
  } else if (type === 'topic') {
    const chapter = row.chapter;
    const subject = chapter?.subject;
    const group = subject?.group;
    const cls = group?.class;
    classTitle = cls?.title || 'Unknown Class';
    subjectTitle = subject?.title || 'Unknown Subject';
    chapterTitle = chapter?.title || 'Unknown Chapter';
    link = `/topic/${row.slug}`;
  }

  return { classTitle, subjectTitle, chapterTitle, link };
}

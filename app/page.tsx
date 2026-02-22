import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createSupabaseServerClient();

  const [classesCountRes, subjectsCountRes, chaptersCountRes, topicsCountRes, articlesCountRes, usersCountRes] = await Promise.all([
    supabase.from('curriculum_classes').select('*', { count: 'exact', head: true }),
    supabase.from('curriculum_subjects').select('*', { count: 'exact', head: true }),
    supabase.from('curriculum_chapters').select('*', { count: 'exact', head: true }),
    supabase.from('curriculum_topics').select('*', { count: 'exact', head: true }),
    supabase.from('curriculum_topics').select('*', { count: 'exact', head: true }).not('body_markdown', 'is', null),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
  ]);

  return (
    <div className="page-wrap">
      <section className="hero card">
        <h1>Open Curriculum Library of Bangladesh</h1>
        <p>
          A community-driven knowledge base for NCTB students. Browse by class, group, subject, chapter, and topic.
          Write or improve articles, solve problems with AI, and build reputation by improving quality.
        </p>
        <div className="stats-grid">
          <Stat label="Classes" value={classesCountRes.count ?? 0} />
          <Stat label="Subjects" value={subjectsCountRes.count ?? 0} />
          <Stat label="Chapters" value={chaptersCountRes.count ?? 0} />
          <Stat label="Topics" value={topicsCountRes.count ?? 0} />
          <Stat label="Topics with Content" value={articlesCountRes.count ?? 0} />
          <Stat label="Contributors" value={usersCountRes.count ?? 0} />
        </div>
        <div className="btn-row">
          <Link href="/browse" className="btn btn-primary">
            Browse Curriculum
          </Link>
          <Link href="/suggest" className="btn btn-secondary">
            Suggest Feature/Fix
          </Link>
          <Link href="/problem-solver" className="btn btn-secondary">
            AI Problem Solver
          </Link>
          <Link href="/recommend-topic" className="btn btn-secondary">
            What Should I Learn?
          </Link>
        </div>
      </section>

      <section className="card">
        <h2>How Contribution Works</h2>
        <ol className="ordered">
          <li>Everyone can read freely without login.</li>
          <li>Login with Google only when you want to edit, add, or propose changes.</li>
          <li>High-reputation users can publish directly. Others submit proposals for review.</li>
          <li>Approved contributions reward both proposer and reviewer reputation.</li>
          <li>Every article displays contributors and pending proposals for transparency.</li>
        </ol>
      </section>

      <section className="card">
        <h2>Tech Stack</h2>
        <ul>
          <li>Frontend: Next.js App Router, mobile-first responsive UI.</li>
          <li>Backend/Auth/DB: Supabase (Google OAuth + Postgres + RLS).</li>
          <li>AI Model: Groq API with GPT OSS 120B.</li>
          <li>Content Format: Markdown + LaTeX rendering.</li>
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat card-sub">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

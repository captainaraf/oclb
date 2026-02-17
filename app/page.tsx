import Link from "next/link";
import { curriculum, getStats } from "@/data/curriculum";

export default function Home() {
  const stats = getStats();

  return (
    <div className="page-content-full">
      <div className="home-hero">
        <h1>Open Curriculum Library of Bangladesh</h1>
        <p>
          A free, open knowledge vault for the NCTB curriculum. Browse topics by grade,
          group, and subject. Study detailed articles in Bangla and practice with problems.
        </p>
        <div className="home-stats">
          <div className="home-stat">
            <div className="home-stat-num">{stats.chapterCount}</div>
            <div className="home-stat-label">Chapters</div>
          </div>
          <div className="home-stat">
            <div className="home-stat-num">{stats.topicCount}</div>
            <div className="home-stat-label">Topics</div>
          </div>
          <div className="home-stat">
            <div className="home-stat-num">{stats.problemCount}</div>
            <div className="home-stat-label">Problems</div>
          </div>
        </div>
      </div>

      <div className="home-section">
        <h2>Available Subjects</h2>
        <ul className="subject-list">
          {curriculum.map((grade) =>
            grade.groups.map((group) =>
              group.subjects.map((subject) => (
                <li key={subject.id}>
                  <Link
                    href={`/browse/${grade.id}/${group.id}/${subject.id}`}
                    className="subject-list"
                  >
                    {subject.title}
                  </Link>
                  <span className="subject-tag">{grade.title}</span>
                  <span className="subject-tag" style={{ background: "#fff8e1", color: "#f57f17" }}>
                    {group.title}
                  </span>
                  <span style={{ fontSize: 13, color: "#72777d" }}>
                    — {subject.chapters.length} chapters, {subject.chapters.reduce((a, c) => a + c.topics.length, 0)} topics
                  </span>
                </li>
              ))
            )
          )}
        </ul>
      </div>

      <div className="home-section">
        <h2>Getting Started</h2>
        <p style={{ fontSize: 15, color: "#54595d", lineHeight: 1.7 }}>
          OCLB organizes the national curriculum into a browsable knowledge base. Each topic article
          includes detailed explanations in Bangla, along with practice problems and solutions. Use
          the <Link href="/browse">Browse</Link> page to explore by grade and subject, or search for
          a specific topic using the search bar above.
        </p>
        <p style={{ fontSize: 15, color: "#54595d", lineHeight: 1.7, marginTop: 8 }}>
          Currently featuring the <strong>HSC Physics</strong> syllabus (Grades 11–12) as our
          baseline. More subjects coming soon.
        </p>
      </div>
    </div>
  );
}

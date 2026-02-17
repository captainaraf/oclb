import Link from "next/link";
import { curriculum } from "@/data/curriculum";

export default function BrowsePage() {
    return (
        <div className="page-content-full">
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, paddingBottom: 8, borderBottom: "2px solid var(--green-primary)" }}>
                Browse Curriculum
            </h1>
            {curriculum.map((grade) => (
                <div key={grade.id} className="browse-grade">
                    <h2>{grade.title}</h2>
                    {grade.groups.map((group) => (
                        <div key={group.id} className="browse-group">
                            <h3>{group.title} Group</h3>
                            <ul className="subject-list">
                                {group.subjects.map((subject) => (
                                    <li key={subject.id}>
                                        <Link
                                            href={`/browse/${grade.id}/${group.id}/${subject.id}`}
                                            className="browse-subject-link"
                                        >
                                            {subject.title}
                                        </Link>
                                        <span style={{ fontSize: 13, color: "#72777d" }}>
                                            ({subject.chapters.length} chapters, {subject.chapters.reduce((a, c) => a + c.topics.length, 0)} topics)
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

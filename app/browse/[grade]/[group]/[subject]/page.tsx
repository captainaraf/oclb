import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import { curriculum } from "@/data/curriculum";

interface Props {
    params: Promise<{ grade: string; group: string; subject: string }>;
}

export default async function SubjectPage({ params }: Props) {
    const { grade: gradeId, group: groupId, subject: subjectId } = await params;

    const grade = curriculum.find((g) => g.id === gradeId);
    const group = grade?.groups.find((g) => g.id === groupId);
    const subject = group?.subjects.find((s) => s.id === subjectId);

    if (!grade || !group || !subject) return notFound();

    return (
        <div className="page-content-full">
            <Breadcrumb
                items={[
                    { label: "Home", href: "/" },
                    { label: "Browse", href: "/browse" },
                    { label: grade.title, href: "/browse" },
                    { label: group.title },
                    { label: subject.title },
                ]}
            />
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                {subject.title}
            </h1>
            <p style={{ fontSize: 14, color: "#72777d", marginBottom: 24 }}>
                {grade.title} • {group.title} Group •{" "}
                {subject.chapters.length} chapters •{" "}
                {subject.chapters.reduce((a, c) => a + c.topics.length, 0)} topics
            </p>

            <div className="toc-box">
                <h3>Contents</h3>
                <div className="toc-list">
                    {subject.chapters.map((ch) => (
                        <div key={ch.id} className="toc-chapter">
                            <div className="toc-chapter-title">
                                {ch.order}. {ch.title}
                            </div>
                            <ul className="toc-topics">
                                {ch.topics.map((topic) => (
                                    <li key={topic.id}>
                                        <Link href={`/topic/${topic.id}`}>{topic.title}</Link>
                                        {topic.problems.length > 0 && (
                                            <span style={{ fontSize: 11, color: "#C7243A", marginLeft: 6 }}>
                                                ({topic.problems.length} problems)
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

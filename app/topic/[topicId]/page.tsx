import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import Sidebar from "@/components/Sidebar";
import TopicContent from "@/components/TopicContent";
import { getBreadcrumb } from "@/data/curriculum";

interface Props {
    params: Promise<{ topicId: string }>;
}

export default async function TopicPage({ params }: Props) {
    const { topicId } = await params;
    const bc = getBreadcrumb(topicId);

    if (!bc) return notFound();

    const { grade, group, subject, chapter, topic } = bc;

    return (
        <div className="page-layout">
            <Sidebar
                chapters={subject.chapters}
                activeTopicId={topic.id}
                subjectTitle={`${subject.title} — ${grade.title}`}
            />
            <main className="page-content">
                <Breadcrumb
                    items={[
                        { label: "Home", href: "/" },
                        { label: grade.title, href: "/browse" },
                        { label: subject.title, href: `/browse/${grade.id}/${group.id}/${subject.id}` },
                        { label: chapter.title },
                        { label: topic.title },
                    ]}
                />
                <TopicContent topic={topic} />
            </main>
        </div>
    );
}

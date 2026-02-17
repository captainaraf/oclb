import Link from "next/link";
import { searchTopics, getBreadcrumb } from "@/data/curriculum";

interface Props {
    searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
    const { q = "" } = await searchParams;
    const results = q ? searchTopics(q) : [];

    return (
        <div className="page-content-full">
            <h1 className="search-results-title">
                {q ? `Search results for "${q}"` : "Search"}
            </h1>
            {q && results.length === 0 && (
                <p style={{ color: "#72777d" }}>No topics found matching your query.</p>
            )}
            {results.map((topic) => {
                const bc = getBreadcrumb(topic.id);
                return (
                    <div key={topic.id} className="search-result-item">
                        <h3>
                            <Link href={`/topic/${topic.id}`}>{topic.title}</Link>
                        </h3>
                        {bc && (
                            <p>
                                {bc.grade.title} › {bc.subject.title} › {bc.chapter.title}
                                {topic.problems.length > 0 && (
                                    <span style={{ color: "#C7243A", marginLeft: 8 }}>
                                        {topic.problems.length} problems
                                    </span>
                                )}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

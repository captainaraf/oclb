"use client";
import ReactMarkdown from "react-markdown";
import { Topic } from "@/data/curriculum";
import ProblemBlock from "./ProblemBlock";

export default function TopicContent({ topic }: { topic: Topic }) {
    return (
        <div>
            <h1 className="article-title">{topic.title}</h1>
            <div className="article-meta">
                NCTB Curriculum • OCLB Article
            </div>
            <div className="article-body">
                <ReactMarkdown>{topic.content}</ReactMarkdown>
            </div>
            {topic.problems.length > 0 && (
                <div className="problems-section">
                    <h2 className="problems-title">
                        <span>📝</span> Practice Problems
                    </h2>
                    {topic.problems.map((prob, i) => (
                        <ProblemBlock key={prob.id} problem={prob} index={i} />
                    ))}
                </div>
            )}
        </div>
    );
}

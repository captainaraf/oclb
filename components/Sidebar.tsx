"use client";
import Link from "next/link";
import { useState } from "react";
import { Chapter } from "@/data/curriculum";

interface SidebarProps {
    chapters: Chapter[];
    activeTopicId?: string;
    subjectTitle: string;
}

export default function Sidebar({ chapters, activeTopicId, subjectTitle }: SidebarProps) {
    const [openChapters, setOpenChapters] = useState<Set<string>>(() => {
        if (activeTopicId) {
            const ch = chapters.find(c => c.topics.some(t => t.id === activeTopicId));
            return ch ? new Set([ch.id]) : new Set<string>();
        }
        return new Set<string>();
    });

    function toggleChapter(id: string) {
        setOpenChapters(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    return (
        <aside className="page-sidebar">
            <div className="sidebar-section">
                <div className="sidebar-section-title">{subjectTitle}</div>
            </div>
            {chapters.map((ch) => {
                const isOpen = openChapters.has(ch.id);
                return (
                    <div key={ch.id} className="sidebar-section">
                        <button
                            className={`sidebar-chapter${isOpen ? " open" : ""}`}
                            onClick={() => toggleChapter(ch.id)}
                        >
                            <span>{ch.order}. {ch.title}</span>
                            <span className="chevron">▶</span>
                        </button>
                        {isOpen && (
                            <div className="sidebar-topics">
                                {ch.topics.map((topic) => (
                                    <Link
                                        key={topic.id}
                                        href={`/topic/${topic.id}`}
                                        className={`sidebar-topic${topic.id === activeTopicId ? " active" : ""}`}
                                    >
                                        {topic.title}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </aside>
    );
}

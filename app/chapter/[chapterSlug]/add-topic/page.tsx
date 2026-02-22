import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getChapterWithTopics } from '@/lib/data';
import { createTopicProposal } from '@/app/actions/article';

interface Props {
    params: Promise<{ chapterSlug: string }>;
}

export default async function AddTopicPage({ params }: Props) {
    const { chapterSlug } = await params;
    const chapter = await getChapterWithTopics(chapterSlug);

    if (!chapter) return notFound();

    return (
        <div className="page-wrap">
            <div className="breadcrumbs">
                <Link href="/browse">Browse</Link>
                <span>›</span>
                <Link href={`/chapter/${chapter.slug}`}>{chapter.title}</Link>
                <span>›</span>
                <span>Add Topic</span>
            </div>

            <h1>Add New Topic to {chapter.title}</h1>
            <p className="muted">
                Propose a new topic for this chapter. High-reputation users can publish directly,
                others will submit a proposal for review.
            </p>

            <section className="card">
                <form action={createTopicProposal} className="stack-form">
                    <input type="hidden" name="chapterId" value={chapter.id} />
                    <input type="hidden" name="chapterSlug" value={chapter.slug} />

                    <label>
                        Topic Title
                        <input name="title" placeholder="e.g., Introduction to Kinematics" required minLength={3} />
                    </label>

                    <label>
                        Slug (URL component)
                        <input name="slug" placeholder="e.g., intro-to-kinematics" required pattern="^[a-z0-9\-]+$" title="Only lowercase letters, numbers, and hyphens" />
                        <span className="muted-inline">Prefer lowercase with hyphens.</span>
                    </label>

                    <div className="inline-form wrap">
                        <label>
                            Topic Number
                            <input name="topicNo" type="number" defaultValue={chapter.topics.length + 1} required min={1} />
                        </label>
                    </div>

                    <label>
                        Summary (Optional)
                        <textarea name="summary" rows={3} placeholder="Briefly describe what this topic covers..." />
                    </label>

                    <div className="notice" style={{ marginBottom: 10 }}>
                        <strong>Note:</strong> Creating a topic scaffolds the curriculum entry.
                        Once created, you can write the full article content.
                    </div>

                    <button type="submit" className="btn btn-primary">
                        Create Topic
                    </button>
                </form>
            </section>
        </div>
    );
}

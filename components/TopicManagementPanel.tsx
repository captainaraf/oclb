'use client';

import { useMemo, useState } from 'react';
import { submitTopicManagement } from '@/app/actions/article';

interface Props {
    topicId: string;
    topicSlug: string;
    chapterSlug: string;
    topicNo: number;
    title: string;
    summary: string | null;
    canDirectEdit: boolean;
    isAuthenticated: boolean;
}

export default function TopicManagementPanel({
    topicId,
    topicSlug,
    chapterSlug,
    topicNo,
    title,
    summary,
    canDirectEdit,
    isAuthenticated,
}: Props) {
    const [open, setOpen] = useState(false);
    const [actionType, setActionType] = useState<'edit' | 'delete'>('edit');

    const submitLabel = useMemo(() => {
        if (canDirectEdit) {
            return actionType === 'delete' ? 'Publish Removal' : 'Publish Changes';
        }
        return actionType === 'delete' ? 'Propose Removal' : 'Propose Changes';
    }, [actionType, canDirectEdit]);

    if (!isAuthenticated) return null;

    return (
        <section className="editor-panel card" style={{ borderTop: '4px solid var(--brand-faint)' }}>
            <div className="card-head">
                <div>
                    <h3>Topic Management</h3>
                    <p className="muted small">Rename this topic or remove it from the curriculum.</p>
                </div>
                <button className="btn btn-secondary" onClick={() => setOpen((v) => !v)} type="button">
                    {open ? 'Close' : 'Manage Topic'}
                </button>
            </div>

            {open && (
                <form action={submitTopicManagement} className="stack-form">
                    <input type="hidden" name="topicId" value={topicId} />
                    <input type="hidden" name="topicSlug" value={topicSlug} />
                    <input type="hidden" name="chapterSlug" value={chapterSlug} />

                    <label>
                        Management Action
                        <select
                            name="actionType"
                            value={actionType}
                            onChange={(e) => setActionType(e.target.value as any)}
                        >
                            <option value="edit">Rename / Edit Metadata</option>
                            <option value="delete">Remove Topic Entirely</option>
                        </select>
                    </label>

                    {actionType === 'edit' && (
                        <>
                            <label>
                                Topic Title
                                <input name="title" defaultValue={title} required minLength={3} />
                            </label>

                            <label>
                                URL Slug
                                <input name="slug" defaultValue={topicSlug} required pattern="^[a-z0-9\-]+$" />
                                <span className="muted-inline">Caution: Changing the slug will break old links.</span>
                            </label>

                            <label>
                                Topic Number
                                <input name="topicNo" type="number" defaultValue={topicNo} required min={1} />
                            </label>

                            <label>
                                Summary
                                <textarea name="summary" defaultValue={summary ?? ''} rows={3} />
                            </label>
                        </>
                    )}

                    <label>
                        Reason for this change
                        <textarea name="reason" placeholder="Explain why this topic needs meta-updates..." rows={2} required />
                    </label>

                    {actionType === 'delete' && (
                        <div className="notice" style={{ color: 'var(--error, red)', marginBottom: 12 }}>
                            <strong>Warning:</strong> This will delete the topic and all its associated articles
                            and problems from the curriculum. Use with extreme caution.
                        </div>
                    )}

                    <button className="btn btn-primary" type="submit" style={actionType === 'delete' ? { background: '#d32f2f' } : {}}>
                        {submitLabel}
                    </button>
                </form>
            )}
        </section>
    );
}

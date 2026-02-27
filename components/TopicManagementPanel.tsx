'use client';

import { useMemo, useState } from 'react';
import { submitCurriculumManagement } from '@/app/actions/article';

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
    const [editData, setEditData] = useState({ title, slug: topicSlug, topicNo, summary: summary ?? '' });

    const submitLabel = useMemo(() => {
        if (canDirectEdit) {
            return actionType === 'delete' ? 'Publish Removal' : 'Publish Changes';
        }
        return actionType === 'delete' ? 'Propose Removal' : 'Propose Changes';
    }, [actionType, canDirectEdit]);

    const handleToggle = () => {
        if (!isAuthenticated) {
            if (confirm('Authentication required to manage curriculum. Sign in with Google now?')) {
                const nextUrl = window.location.pathname;
                window.location.href = `/auth/signin?next=${encodeURIComponent(nextUrl)}`;
            }
            return;
        }
        setOpen((v) => !v);
    };

    const payload = useMemo(() => {
        if (actionType === 'delete') return {};
        return {
            title: editData.title,
            slug: editData.slug,
            topic_no: Number(editData.topicNo),
            summary: editData.summary
        };
    }, [actionType, editData]);

    return (
        <section className="editor-panel card" style={{ borderTop: '4px solid var(--brand-faint)' }}>
            <div className="card-head">
                <div>
                    <h3>Topic Management</h3>
                    <p className="muted small">Rename this topic or remove it from the curriculum.</p>
                </div>
                <button className="btn btn-secondary" onClick={handleToggle} type="button">
                    {open ? 'Close' : 'Manage Topic'}
                </button>
            </div>

            {open && (
                <form action={submitCurriculumManagement} className="stack-form">
                    <input type="hidden" name="targetId" value={topicId} />
                    <input type="hidden" name="targetType" value="topic" />
                    <input type="hidden" name="actionType" value={actionType} />
                    <input type="hidden" name="payload" value={JSON.stringify(payload)} />
                    <input type="hidden" name="redirectUrl" value={`/topic/${topicSlug}`} />

                    <label>
                        Management Action
                        <select
                            name="managementAction"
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
                                <input
                                    name="titleField"
                                    value={editData.title}
                                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                                    required
                                    minLength={3}
                                />
                            </label>

                            <label>
                                URL Slug
                                <input
                                    name="slugField"
                                    value={editData.slug}
                                    onChange={(e) => setEditData({ ...editData, slug: e.target.value })}
                                    required
                                    pattern="^[a-z0-9\-]+$"
                                />
                                <span className="muted-inline">Caution: Changing the slug will break old links.</span>
                            </label>

                            <label>
                                Topic Number
                                <input
                                    name="topicNoField"
                                    type="number"
                                    value={editData.topicNo}
                                    onChange={(e) => setEditData({ ...editData, topicNo: Number(e.target.value) })}
                                    required
                                    min={1}
                                />
                            </label>

                            <label>
                                Summary
                                <textarea
                                    name="summaryField"
                                    value={editData.summary}
                                    onChange={(e) => setEditData({ ...editData, summary: e.target.value })}
                                    rows={3}
                                />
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

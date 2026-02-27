'use client';

import { useMemo, useState } from 'react';
import { submitCurriculumManagement, submitNewCurriculumItem } from '@/app/actions/article';

interface Props {
    targetId?: string;
    targetType: 'group' | 'subject' | 'chapter' | 'topic';
    parentId?: string;
    parentIdField?: string;
    initialData?: any;
    redirectUrl: string;
    canDirectEdit: boolean;
    isAuthenticated: boolean;
    mode?: 'edit' | 'create';
}

export default function CurriculumManagementPanel({
    targetId,
    targetType,
    parentId,
    parentIdField,
    initialData,
    redirectUrl,
    canDirectEdit,
    isAuthenticated,
    mode = 'edit',
}: Props) {
    const [open, setOpen] = useState(false);
    const [actionType, setActionType] = useState<'edit' | 'delete' | 'create'>(mode);
    const [formData, setFormData] = useState(initialData ?? {});

    const submitLabel = useMemo(() => {
        if (canDirectEdit) {
            if (actionType === 'delete') return 'Publish Removal';
            if (actionType === 'create') return 'Publish Creation';
            return 'Publish Changes';
        }
        if (actionType === 'delete') return 'Propose Removal';
        if (actionType === 'create') return 'Propose Creation';
        return 'Propose Changes';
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
        return formData;
    }, [actionType, formData]);

    const title = mode === 'create' ? `Add New ${targetType}` : `Manage ${targetType}`;

    return (
        <section className="editor-panel card" style={{ borderTop: '4px solid var(--brand-faint)' }}>
            <div className="card-head">
                <div>
                    <h3>{title}</h3>
                    <p className="muted small">
                        {mode === 'create' ? `Add a new ${targetType} to this section.` : `Edit or remove this ${targetType}.`}
                    </p>
                </div>
                <button className="btn btn-secondary" onClick={handleToggle} type="button">
                    {open ? 'Close' : mode === 'create' ? `+ Add ${targetType}` : `Manage ${targetType}`}
                </button>
            </div>

            {open && (
                <form action={mode === 'create' ? submitNewCurriculumItem : submitCurriculumManagement} className="stack-form">
                    {mode === 'edit' && <input type="hidden" name="targetId" value={targetId} />}
                    {mode === 'create' && (
                        <>
                            <input type="hidden" name="parentId" value={parentId} />
                            <input type="hidden" name="parentIdField" value={parentIdField} />
                        </>
                    )}
                    <input type="hidden" name="targetType" value={targetType} />
                    <input type="hidden" name="actionType" value={actionType} />
                    <input type="hidden" name="payload" value={JSON.stringify(payload)} />
                    <input type="hidden" name="redirectUrl" value={redirectUrl} />

                    {mode === 'edit' && (
                        <label>
                            Management Action
                            <select
                                name="managementAction"
                                value={actionType}
                                onChange={(e) => setActionType(e.target.value as any)}
                            >
                                <option value="edit">Edit Metadata</option>
                                <option value="delete">Remove Entirely</option>
                            </select>
                        </label>
                    )}

                    {actionType !== 'delete' && (
                        <>
                            <label>
                                Title
                                <input
                                    name="titleField"
                                    value={formData.title ?? ''}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    minLength={2}
                                />
                            </label>

                            <label>
                                URL Slug
                                <input
                                    name="slugField"
                                    value={formData.slug ?? ''}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    required
                                    pattern="^[a-z0-9\-]+$"
                                />
                            </label>

                            {(targetType === 'chapter' || targetType === 'topic') && (
                                <label>
                                    {targetType === 'chapter' ? 'Chapter Number' : 'Topic Number'}
                                    <input
                                        name="noField"
                                        type="number"
                                        value={formData.chapter_no || formData.topic_no || ''}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                [targetType === 'chapter' ? 'chapter_no' : 'topic_no']: Number(e.target.value),
                                            })
                                        }
                                        required
                                        min={1}
                                    />
                                </label>
                            )}

                            {(targetType === 'subject' || targetType === 'group') && (
                                <label>
                                    Sort Order
                                    <input
                                        name="sortOrderField"
                                        type="number"
                                        value={formData.sort_order ?? ''}
                                        onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                                        required
                                        min={0}
                                    />
                                </label>
                            )}

                            {targetType === 'subject' && (
                                <label>
                                    Subject Code
                                    <input
                                        name="codeField"
                                        value={formData.subject_code ?? ''}
                                        onChange={(e) => setFormData({ ...formData, subject_code: e.target.value })}
                                    />
                                </label>
                            )}

                            {(targetType === 'chapter' || targetType === 'topic') && (
                                <label>
                                    Summary
                                    <textarea
                                        name="summaryField"
                                        value={formData.summary ?? ''}
                                        onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                                        rows={3}
                                    />
                                </label>
                            )}
                        </>
                    )}

                    <label>
                        Reason for this change
                        <textarea name="reason" placeholder="Explain why this change is needed..." rows={2} required />
                    </label>

                    {actionType === 'delete' && (
                        <div className="notice" style={{ color: 'var(--error, red)', marginBottom: 12 }}>
                            <strong>Warning:</strong> This will delete the {targetType} and ALL its nested content (chapters, topics, articles). This cannot be undone.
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

'use client';

import { useMemo, useState } from 'react';
import { submitArticleChange } from '@/app/actions/article';

interface Props {
  topicId: string;
  topicSlug: string;
  hasArticle: boolean;
  initialMarkdown?: string;
  canDirectEdit: boolean;
  isAuthenticated: boolean;
}

export default function ArticleEditorPanel({
  topicId,
  topicSlug,
  hasArticle,
  initialMarkdown,
  canDirectEdit,
  isAuthenticated,
}: Props) {
  const [open, setOpen] = useState(false);
  const [actionType, setActionType] = useState<'edit' | 'create' | 'mistake_report' | 'delete'>(
    hasArticle ? 'edit' : 'create',
  );

  const submitLabel = useMemo(() => {
    if (canDirectEdit) {
      if (actionType === 'delete') return 'Publish Removal';
      if (actionType === 'create') return 'Publish Content';
      if (actionType === 'mistake_report') return 'Submit Report';
      return 'Publish Update';
    }
    if (actionType === 'delete') return 'Propose Removal';
    if (actionType === 'create') return 'Propose New Content';
    if (actionType === 'mistake_report') return 'Propose Mistake Report';
    return 'Propose Update';
  }, [actionType, canDirectEdit]);

  const handleToggle = () => {
    if (!isAuthenticated) {
      if (confirm('Authentication required to contribute. Sign in with Google now?')) {
        const nextUrl = window.location.pathname;
        window.location.href = `/auth/signin?next=${encodeURIComponent(nextUrl)}`;
      }
      return;
    }
    setOpen((v) => !v);
  };

  return (
    <section className="editor-panel card">
      <div className="card-head">
        <h3>Contribute</h3>
        <button className="btn btn-secondary" onClick={handleToggle} type="button">
          {open ? 'Close' : canDirectEdit ? 'Edit Directly' : 'Propose Change'}
        </button>
      </div>

      {open && (
        <form action={submitArticleChange} className="stack-form">
          <input type="hidden" name="topicId" value={topicId} />
          <input type="hidden" name="topicSlug" value={topicSlug} />
          <input type="hidden" name="hasArticle" value={String(hasArticle)} />
          <input type="hidden" name="aiAssisted" value="false" />

          <label>
            Action
            <select name="actionType" value={actionType} onChange={(e) => setActionType(e.target.value as typeof actionType)}>
              {!hasArticle && <option value="create">Create Topic Content</option>}
              {hasArticle && <option value="edit">Edit Topic Content</option>}
              {hasArticle && <option value="delete">Delete Topic Content</option>}
              <option value="mistake_report">Report Mistake</option>
            </select>
          </label>

          {actionType !== 'delete' && (
            <>
              <label>
                Markdown Content
                <textarea
                  name="markdown"
                  defaultValue={initialMarkdown ?? ''}
                  placeholder="Write content in Markdown. Inline LaTeX: $a^2+b^2=c^2$, block LaTeX: $$E=mc^2$$"
                  rows={14}
                  required={actionType !== 'mistake_report'}
                />
              </label>
            </>
          )}

          <label>
            Reason
            <textarea name="reason" placeholder="Why this change is needed" rows={3} required />
          </label>

          <button className="btn btn-primary" type="submit">
            {submitLabel}
          </button>
        </form>
      )}
    </section>
  );
}

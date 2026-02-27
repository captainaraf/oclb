'use client';

import { useState } from 'react';
import { submitArticleChange } from '@/app/actions/article';

interface Props {
  topicId: string;
  topicSlug: string;
  topicTitle: string;
  chapterTitle?: string;
  subjectTitle?: string;
  hasArticle: boolean;
  articleMarkdown?: string;
  isAuthenticated: boolean;
}

export default function AiAssistPanel({
  topicId,
  topicSlug,
  topicTitle,
  chapterTitle,
  subjectTitle,
  hasArticle,
  articleMarkdown,
  isAuthenticated,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [draftMarkdown, setDraftMarkdown] = useState(articleMarkdown ?? '');
  const [customPrompt, setCustomPrompt] = useState('');
  const [note, setNote] = useState('AI generated draft for community review');
  const [showOptions, setShowOptions] = useState(false);

  async function runGenerate() {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle,
          chapterTitle,
          subjectTitle,
          customPrompt
        }),
      });
      const data = await response.json();
      if (data.markdown) {
        setDraftMarkdown(data.markdown);
        setNote('AI-generated article draft. Please verify before publishing.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function runReview() {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/review-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: topicTitle,
          markdown: articleMarkdown,
          topicTitle,
          customPrompt: customPrompt || undefined
        }),
      });
      const data = await response.json();
      setDraftMarkdown(data.markdown ?? articleMarkdown ?? '');
      setNote(data.summary ?? 'AI review suggestions applied. Please verify.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card ai-panel">
      <div className="card-head">
        <h3>AI Assistant</h3>
        <button
          className="btn btn-secondary small"
          onClick={() => setShowOptions(!showOptions)}
          type="button"
        >
          {showOptions ? 'Hide Options' : 'Customize Prompt'}
        </button>
      </div>

      <p className="muted">
        Generate a first draft or review existing content with GPT OSS 120B.
      </p>

      {showOptions && (
        <div className="stack-form" style={{ marginTop: '1rem', borderTop: '1px solid var(--line)', paddingTop: '1rem' }}>
          <div className="inline-form wrap">
            <label style={{ flex: 1 }}>
              Subject Context
              <input value={subjectTitle ?? ''} disabled placeholder="Subject name..." />
            </label>
            <label style={{ flex: 1 }}>
              Chapter Context
              <input value={chapterTitle ?? ''} disabled placeholder="Chapter name..." />
            </label>
          </div>
          <label>
            Custom Instructions
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g. 'Explain this like I'm 10' or 'Focus on the mathematical derivation'..."
              rows={3}
            />
          </label>
        </div>
      )}

      <div className="btn-row" style={{ marginTop: '1rem' }}>
        <button className="btn btn-secondary" type="button" disabled={loading} onClick={runGenerate}>
          {loading ? 'Running...' : 'Generate Draft'}
        </button>
        {hasArticle && (
          <button className="btn btn-secondary" type="button" disabled={loading} onClick={runReview}>
            {loading ? 'Running...' : 'Review Existing'}
          </button>
        )}
      </div>

      {draftMarkdown && (
        <div style={{ marginTop: '1.5rem' }}>
          <label>
            Draft Preview (Edit before submitting)
            <textarea value={draftMarkdown} onChange={(e) => setDraftMarkdown(e.target.value)} rows={12} />
          </label>

          <form
            action={submitArticleChange}
            className="stack-form"
            onSubmit={(e) => {
              if (!isAuthenticated) {
                e.preventDefault();
                if (confirm('Authentication required to submit AI drafts. Sign in with Google now?')) {
                  const nextUrl = window.location.pathname;
                  window.location.href = `/auth/signin?next=${encodeURIComponent(nextUrl)}`;
                }
              }
            }}
          >
            <input type="hidden" name="topicId" value={topicId} />
            <input type="hidden" name="topicSlug" value={topicSlug} />
            <input type="hidden" name="hasArticle" value={String(hasArticle)} />
            <input type="hidden" name="actionType" value={hasArticle ? 'ai_review_update' : 'create'} />
            <input type="hidden" name="markdown" value={draftMarkdown} />
            <input type="hidden" name="reason" value={note} />
            <input type="hidden" name="aiAssisted" value="true" />
            <button className="btn btn-primary" type="submit">
              {hasArticle ? 'Submit AI Update' : 'Submit AI Draft'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

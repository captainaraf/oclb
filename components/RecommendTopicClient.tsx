'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default function RecommendTopicClient() {
  const [problem, setProblem] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  async function recommend() {
    if (!problem.trim()) return;
    setLoading(true);
    try {
      const response = await fetch('/api/ai/recommend-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem }),
      });
      const data = await response.json();
      setResult(data.recommendation ?? 'No recommendation returned.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap">
      <h1>What Should I Learn?</h1>
      <p className="muted">
        Describe a problem and the assistant suggests which chapter/topic you should learn first and why.
      </p>

      <textarea
        rows={7}
        value={problem}
        onChange={(e) => setProblem(e.target.value)}
        placeholder="Example: I keep making mistakes with projectile range and max height problems."
      />

      <button className="btn btn-primary" type="button" onClick={recommend} disabled={loading}>
        {loading ? 'Thinking...' : 'Recommend Topic'}
      </button>

      {result && (
        <section className="card">
          <h3>Recommendation</h3>
          <div className="article-markdown">
            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
              {result}
            </ReactMarkdown>
          </div>
        </section>
      )}
    </div>
  );
}

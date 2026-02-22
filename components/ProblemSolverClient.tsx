'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default function ProblemSolverClient() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  async function solve() {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const response = await fetch('/api/ai/solve-problem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await response.json();
      setResult(data.answer ?? 'No answer returned.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap">
      <h1>AI Problem Solver</h1>
      <p className="muted">Paste a problem and get a step-by-step explanation with formulas.</p>

      <textarea
        rows={7}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Type your math/science problem here..."
      />
      <button className="btn btn-primary" type="button" onClick={solve} disabled={loading}>
        {loading ? 'Solving...' : 'Solve Problem'}
      </button>

      {result && (
        <section className="card">
          <h3>Solution</h3>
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

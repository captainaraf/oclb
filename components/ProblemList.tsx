'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface Problem {
  id: string;
  question_markdown: string;
  solution_markdown: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export default function ProblemList({ problems }: { problems: Problem[] }) {
  return (
    <section className="card">
      <h3>Practice Problems</h3>
      {problems.length === 0 && <p className="muted">No curated problems yet for this chapter.</p>}
      {problems.map((problem, index) => (
        <ProblemItem key={problem.id} problem={problem} index={index + 1} />
      ))}
    </section>
  );
}

function ProblemItem({ problem, index }: { problem: Problem; index: number }) {
  const [show, setShow] = useState(false);

  return (
    <article className="problem-item">
      <div className="problem-head">
        <span>Problem {index}</span>
        <span className={`pill ${problem.difficulty}`}>{problem.difficulty}</span>
      </div>
      <div className="article-markdown">
        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
          {problem.question_markdown}
        </ReactMarkdown>
      </div>
      <button className="btn btn-secondary" type="button" onClick={() => setShow((v) => !v)}>
        {show ? 'Hide Solution' : 'Show Solution'}
      </button>
      {show && (
        <div className="solution">
          <div className="article-markdown">
            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
              {problem.solution_markdown}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </article>
  );
}

import Link from 'next/link';
import { submitProductSuggestion } from '@/app/actions/suggestions';
import { getPublicSuggestionBoard } from '@/lib/data';

interface Props {
  searchParams: Promise<{ submitted?: string; error?: string }>;
}

interface SuggestionBoardEntry {
  id: string;
  title: string;
  details: string;
  suggestion_type: 'feature' | 'improvement' | 'bug' | 'content' | 'other';
  status: 'open' | 'in_review' | 'planned' | 'completed';
  priority: number;
  created_at: string;
}

export default async function SuggestPage({ searchParams }: Props) {
  const { submitted, error } = await searchParams;
  const board = (await getPublicSuggestionBoard()) as SuggestionBoardEntry[];

  return (
    <div className="page-wrap">
      <h1>Suggest A Feature Or Fix</h1>
      <p className="muted">
        Anyone can submit suggestions: new features, product updates, bug fixes, content-system ideas, or general
        improvements.
      </p>

      {submitted === '1' && <p className="notice">Thanks. Your suggestion has been submitted.</p>}
      {error && <p className="notice">{error}</p>}

      <section className="card">
        <h2>Submit Suggestion</h2>
        <form action={submitProductSuggestion} className="stack-form">
          <label>
            Suggestion Type
            <select name="suggestionType" defaultValue="feature" required>
              <option value="feature">Feature request</option>
              <option value="improvement">Improvement/update</option>
              <option value="bug">Bug report</option>
              <option value="content">Content workflow improvement</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label>
            Title
            <input name="title" placeholder="Short title" minLength={5} required />
          </label>

          <label>
            Details
            <textarea
              name="details"
              rows={7}
              minLength={15}
              placeholder="Describe the problem or idea, expected behavior, and why it helps students."
              required
            />
          </label>

          <div className="inline-form wrap">
            <label>
              Name (optional)
              <input name="reporterName" placeholder="Your name" />
            </label>
            <label>
              Email (optional)
              <input name="reporterEmail" type="email" placeholder="you@example.com" />
            </label>
          </div>

          <button className="btn btn-primary" type="submit">
            Submit Suggestion
          </button>
        </form>
      </section>

      <section className="card">
        <h2>All Public Suggestions</h2>
        <p className="muted">Track real-time feedback and planned improvements from the community below.</p>
        {board.length === 0 ? (
          <p className="muted">No roadmap items published yet.</p>
        ) : (
          <ul>
            {board.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong> • {item.suggestion_type} • {item.status} • priority {item.priority}
                <div className="muted">{item.details}</div>
                <div className="muted">{new Date(item.created_at).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        )}
        <p className="muted" style={{ marginTop: 10 }}>
          Looking for curriculum content updates? You can also use topic-level proposal tools from the{' '}
          <Link href="/browse">browse pages</Link>.
        </p>
      </section>
    </div>
  );
}

import Link from 'next/link';
import { submitCommunityFeedback } from '@/app/actions/feedback';
import { getPublicFeedbackBoard } from '@/lib/data';

interface Props {
  searchParams: Promise<{ submitted?: string; error?: string }>;
}

interface FeedbackBoardEntry {
  id: string;
  title: string;
  details: string;
  feedback_type: 'feature' | 'improvement' | 'bug' | 'content' | 'other';
  status: 'open' | 'in_review' | 'planned' | 'completed';
  priority: number;
  created_at: string;
}

export default async function ContactFeedbackPage({ searchParams }: Props) {
  const { submitted, error } = await searchParams;
  const board = (await getPublicFeedbackBoard()) as FeedbackBoardEntry[];

  return (
    <div className="page-wrap">
      <h1>Contact & Feedback</h1>
      <p className="muted">
        Reach out to us directly, or submit public feedback (features, bugs, ideas) to help improve the platform.
      </p>

      {submitted === '1' && <p className="notice">Thanks! Your feedback has been submitted.</p>}
      {error && <p className="notice">{error}</p>}

      <div className="contact-methods card" style={{ marginBottom: '2rem' }}>
        <h2>Direct Contact</h2>
        <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
          <li style={{ marginBottom: '0.5rem' }}>
            <strong>Email:</strong> <a href="mailto:hello@oclb.example.com">shaidozzamanaraf21@gmail.com</a>
          </li>
          <li style={{ marginBottom: '0.5rem' }}>
            <strong>Phone:</strong> <a href="tel:+8801752646915">+880 1752646915</a>
          </li>
          <li style={{ marginBottom: '0.5rem' }}>
            <strong>Discord:</strong> <a href="https://discord.gg/3NSZt8TEtq" target="_blank" rel="noopener noreferrer">Join our Community Server</a>
          </li>
        </ul>
      </div>

      <section className="card">
        <h2>Submit Feedback</h2>
        <form action={submitCommunityFeedback} className="stack-form">
          <label>
            Feedback Type
            <select name="feedbackType" defaultValue="feature" required>
              <option value="feature">Feature request</option>
              <option value="improvement">Improvement/update</option>
              <option value="bug">Bug report</option>
              <option value="content">Content workflow improvement</option>
              <option value="other">Other feedback</option>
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
            Submit Feedback
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Public Feedback Board</h2>
        <p className="muted">Track real-time feedback and planned improvements from the community below.</p>
        {board.length === 0 ? (
          <p className="muted">No feedback items published yet.</p>
        ) : (
          <ul>
            {board.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong> • {item.feedback_type} • {item.status} • priority {item.priority}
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

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface RevisionEntry {
  id: string;
  change_summary: string | null;
  created_at: string;
  topic: { id: string; title: string; slug: string } | { id: string; title: string; slug: string }[] | null;
}

interface ProposalEntry {
  id: string;
  action_type: string;
  status: string;
  created_at: string;
  topic: { slug: string; title: string } | { slug: string; title: string }[] | null;
}

interface SuggestionEntry {
  id: string;
  title: string;
  suggestion_type: 'feature' | 'improvement' | 'bug' | 'content' | 'other';
  status: 'open' | 'in_review' | 'planned' | 'completed' | 'rejected';
  created_at: string;
}

export default async function ProfilePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/signin?next=/profile');
  }

  const [{ data: profile }, { data: revisions }, { data: proposals }, { data: repEvents }, { data: suggestions }] = await Promise.all([
    supabase
      .from('user_profiles')
      .select('id, full_name, avatar_url, reputation, role, bio, created_at')
      .eq('id', user.id)
      .single(),
    supabase
      .from('article_revisions')
      .select('id, topic_id, change_summary, created_at, topic:curriculum_topics(id, title, slug)')
      .eq('editor_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('change_proposals')
      .select('id, action_type, status, reason, created_at, topic:curriculum_topics(slug, title)')
      .eq('proposer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('reputation_events')
      .select('id, delta, reason, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30),
    supabase
      .from('product_suggestions')
      .select('id, title, suggestion_type, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  return (
    <div className="page-wrap">
      <h1>My Profile</h1>
      <section className="card">
        <p>
          <strong>Name:</strong> {profile?.full_name ?? 'Not set'}
        </p>
        <p>
          <strong>Role:</strong> {profile?.role}
        </p>
        <p>
          <strong>Reputation:</strong> {profile?.reputation}
        </p>
        <p>
          <strong>Joined:</strong> {profile ? new Date(profile.created_at).toLocaleDateString() : '-'}
        </p>
      </section>

      <section className="card">
        <h2>Edit History</h2>
        {revisions?.length ? (
          <ul>
            {(revisions as RevisionEntry[]).map((rev) => {
              const topic = Array.isArray(rev.topic) ? rev.topic[0] : rev.topic;
              return (
                <li key={rev.id}>
                  {new Date(rev.created_at).toLocaleString()} • {rev.change_summary ?? 'Topic content update'} •{' '}
                  {topic?.slug ? <Link href={`/topic/${topic.slug}`}>{topic.title}</Link> : topic?.title ?? 'Topic'}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">No direct edits yet.</p>
        )}
      </section>

      <section className="card">
        <h2>Proposal History</h2>
        {proposals?.length ? (
          <ul>
            {(proposals as ProposalEntry[]).map((proposal) => {
              const topic = Array.isArray(proposal.topic) ? proposal.topic[0] : proposal.topic;
              return (
                <li key={proposal.id}>
                  {new Date(proposal.created_at).toLocaleString()} • {proposal.action_type} • {proposal.status} •{' '}
                  {topic?.slug ? <Link href={`/topic/${topic.slug}`}>{topic.title}</Link> : 'General'}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">No proposals yet.</p>
        )}
      </section>

      <section className="card">
        <h2>My Product Suggestions</h2>
        {suggestions?.length ? (
          <ul>
            {(suggestions as SuggestionEntry[]).map((suggestion) => (
              <li key={suggestion.id}>
                {new Date(suggestion.created_at).toLocaleString()} • {suggestion.suggestion_type} • {suggestion.status} •{' '}
                {suggestion.title}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            No product suggestions yet. <Link href="/suggest">Submit one here</Link>.
          </p>
        )}
      </section>

      <section className="card">
        <h2>Reputation Timeline</h2>
        {repEvents?.length ? (
          <ul>
            {repEvents.map((event) => (
              <li key={event.id}>
                {new Date(event.created_at).toLocaleString()} • {event.delta >= 0 ? '+' : ''}
                {event.delta} • {event.reason}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No reputation events yet.</p>
        )}
      </section>
    </div>
  );
}

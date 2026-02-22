import { approveProposal, rejectProposal } from '@/app/actions/article';

interface ProposalListProps {
  topicSlug: string;
  proposals: Array<{
    id: string;
    action_type: string;
    reason: string | null;
    created_at: string;
    proposer:
      | {
          full_name: string | null;
          reputation: number;
          role: string;
        }
      | {
          full_name: string | null;
          reputation: number;
          role: string;
        }[]
      | null;
  }>;
  canReview: boolean;
}

function normalizeProposer(
  proposer: ProposalListProps['proposals'][number]['proposer'],
): { full_name: string | null; reputation: number; role: string } | null {
  if (!proposer) return null;
  if (Array.isArray(proposer)) {
    return proposer[0] ?? null;
  }
  return proposer;
}

export default function ProposalList({ topicSlug, proposals, canReview }: ProposalListProps) {
  return (
    <section className="card">
      <h3>Pending Proposals</h3>
      {proposals.length === 0 && <p className="muted">No pending proposals for this topic.</p>}
      {proposals.map((proposal) => {
        const proposer = normalizeProposer(proposal.proposer);
        return (
          <article key={proposal.id} className="proposal-item">
            <div className="proposal-head">
              <span className="pill neutral">{proposal.action_type}</span>
              <span className="muted">{new Date(proposal.created_at).toLocaleString()}</span>
            </div>
            <p>
              <strong>{proposer?.full_name ?? 'Contributor'}</strong> ({proposer?.role ?? 'student'}, rep{' '}
              {proposer?.reputation ?? 0})
            </p>
            <p>{proposal.reason ?? 'No reason provided.'}</p>

            {canReview && (
              <div className="proposal-actions">
                <form action={approveProposal}>
                  <input type="hidden" name="proposalId" value={proposal.id} />
                  <input type="hidden" name="topicSlug" value={topicSlug} />
                  <input type="hidden" name="reviewNote" value="Approved from topic page" />
                  <button className="btn btn-primary" type="submit">
                    Approve
                  </button>
                </form>

                <form action={rejectProposal}>
                  <input type="hidden" name="proposalId" value={proposal.id} />
                  <input type="hidden" name="topicSlug" value={topicSlug} />
                  <input type="hidden" name="reviewNote" value="Rejected from topic page" />
                  <button className="btn btn-danger" type="submit">
                    Reject
                  </button>
                </form>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

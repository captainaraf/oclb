import { redirect } from 'next/navigation';
import { getAdminDashboardData, getCurrentUserAndProfile } from '@/lib/data';
import { setUserReputation, updateUserRole, createCurriculumItem } from '@/app/actions/admin';
import { approveProposal, rejectProposal } from '@/app/actions/article';
import { reviewCommunityFeedback } from '@/app/actions/feedback';

interface UserRow {
  id: string;
  full_name: string | null;
  reputation: number;
  role: 'student' | 'trusted_editor' | 'moderator' | 'admin';
}

interface ChapterRef {
  id: string;
  slug: string;
  title: string;
  chapter?: { id: string; slug: string; title: string } | { id: string; slug: string; title: string }[] | null;
}

interface ProposerRef {
  id: string;
  full_name: string | null;
  reputation: number;
}

interface ProposalRow {
  id: string;
  action_type: string;
  reason: string | null;
  topic: ChapterRef | ChapterRef[] | null;
  proposer: ProposerRef | ProposerRef[] | null;
}

interface CurriculumClassRow {
  id: string;
  title: string;
}

interface CurriculumGroupRow {
  id: string;
  title: string;
  slug: string;
}

interface CurriculumSubjectRow {
  id: string;
  title: string;
  slug: string;
}

interface CurriculumChapterRow {
  id: string;
  title: string;
  slug: string;
}

interface ReputationEventRow {
  id: string;
  created_at: string;
  user_id: string;
  delta: number;
  reason: string;
}

interface FeedbackUserRef {
  id: string;
  full_name: string | null;
  reputation: number;
}

interface FeedbackRow {
  id: string;
  title: string;
  details: string;
  feedback_type: 'feature' | 'improvement' | 'bug' | 'content' | 'other';
  status: 'open' | 'in_review' | 'planned' | 'completed' | 'rejected';
  priority: number;
  admin_note: string | null;
  created_at: string;
  reporter_name: string | null;
  reporter_email: string | null;
  user: FeedbackUserRef | FeedbackUserRef[] | null;
}

export default async function AdminPage() {
  const { user, profile } = await getCurrentUserAndProfile();
  if (!user) redirect('/auth/signin?next=/admin');
  if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) redirect('/');

  const { users, pendingProposals, recentEvents, classes, groups, subjects, chapters, feedback } = await getAdminDashboardData();

  return (
    <div className="page-wrap">
      <h1>Admin Panel</h1>
      <p className="muted">User moderation, reputation controls, proposal review, and curriculum management.</p>

      <section className="card">
        <h2>Pending Proposals</h2>
        {pendingProposals.length === 0 && <p className="muted">No pending proposals.</p>}
        {(pendingProposals as any[]).map((proposal) => {
          const proposer = Array.isArray(proposal.proposer) ? proposal.proposer[0] : proposal.proposer;
          const topic = Array.isArray(proposal.topic) ? proposal.topic[0] : proposal.topic;
          const chapter = Array.isArray(proposal.chapter) ? proposal.chapter[0] : proposal.chapter;
          const topicChapter = Array.isArray(topic?.chapter) ? topic.chapter[0] : topic?.chapter;

          return (
            <article key={proposal.id} className="proposal-item">
              <p>
                <strong>{proposal.target_type} {proposal.action_type}</strong> by {proposer?.full_name ?? 'User'} (rep {proposer?.reputation ?? 0})
              </p>
              <p>{proposal.reason ?? 'No reason provided.'}</p>
              <div className="muted small">
                {proposal.target_type === 'article' && (
                  <p>Topic: {topic?.title ?? 'No topic linked'} {topicChapter ? `• Chapter: ${topicChapter.title}` : ''}</p>
                )}
                {proposal.target_type === 'topic' && (
                  <p>Topic: {topic?.title || 'New Topic'} {proposal.topic_id ? '' : '(Creation)'}</p>
                )}
                {proposal.target_type === 'chapter' && (
                  <p>Chapter: {chapter?.title || 'New Chapter'} {proposal.chapter_id ? '' : '(Creation)'}</p>
                )}
                {['group', 'subject'].includes(proposal.target_type) && (
                  <p>Metadata change for {proposal.target_type}</p>
                )}
              </div>
              <div className="proposal-actions">
                <form action={approveProposal}>
                  <input type="hidden" name="proposalId" value={proposal.id} />
                  <input type="hidden" name="topicSlug" value={topic?.slug ?? ''} />
                  <input type="hidden" name="reviewNote" value="Approved by admin panel" />
                  <button className="btn btn-primary" type="submit">
                    Approve
                  </button>
                </form>
                <form action={rejectProposal}>
                  <input type="hidden" name="proposalId" value={proposal.id} />
                  <input type="hidden" name="topicSlug" value={topic?.slug ?? ''} />
                  <input type="hidden" name="reviewNote" value="Rejected by admin panel" />
                  <button className="btn btn-danger" type="submit">
                    Reject
                  </button>
                </form>
              </div>
            </article>
          );
        })}
      </section>

      <section className="card">
        <h2 id="feedback">Community Feedback</h2>
        {(feedback as FeedbackRow[]).length === 0 && <p className="muted">No feedback submitted yet.</p>}
        {(feedback as FeedbackRow[]).map((item) => {
          const feedbackUser = Array.isArray(item.user) ? item.user[0] : item.user;
          return (
            <article key={item.id} className="proposal-item">
              <p>
                <strong>{item.title}</strong> • {item.feedback_type} • status: {item.status} • priority: {item.priority}
              </p>
              <p>{item.details}</p>
              <p className="muted">
                Submitted: {new Date(item.created_at).toLocaleString()} • reporter: {feedbackUser?.full_name ?? item.reporter_name ?? 'Anonymous'}{' '}
                {feedbackUser ? `(rep ${feedbackUser.reputation})` : ''}
                {item.reporter_email ? ` • ${item.reporter_email}` : ''}
              </p>
              <form action={reviewCommunityFeedback} className="inline-form wrap">
                <input type="hidden" name="feedbackId" value={item.id} />
                <select name="status" defaultValue={item.status}>
                  <option value="open">open</option>
                  <option value="in_review">in_review</option>
                  <option value="planned">planned</option>
                  <option value="completed">completed</option>
                  <option value="rejected">rejected</option>
                </select>
                <select name="priority" defaultValue={item.priority}>
                  <option value={1}>1 (highest)</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5 (lowest)</option>
                </select>
                <input name="adminNote" defaultValue={item.admin_note ?? ''} placeholder="Admin note" />
                <button className="btn btn-secondary" type="submit">
                  Update Feedback
                </button>
              </form>
            </article>
          );
        })}
      </section>

      <section className="card">
        <h2>User Management</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Reputation</th>
                <th>Set Role</th>
                <th>Set Reputation</th>
              </tr>
            </thead>
            <tbody>
              {(users as UserRow[]).map((u) => (
                <tr key={u.id}>
                  <td>{u.full_name ?? 'Unknown user'}</td>
                  <td>{u.role}</td>
                  <td>{u.reputation}</td>
                  <td>
                    <form action={updateUserRole} className="inline-form">
                      <input type="hidden" name="userId" value={u.id} />
                      <select name="role" defaultValue={u.role}>
                        <option value="student">student</option>
                        <option value="trusted_editor">trusted_editor</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                      <button className="btn btn-secondary" type="submit">
                        Update
                      </button>
                    </form>
                  </td>
                  <td>
                    <form action={setUserReputation} className="inline-form">
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="number" name="reputation" defaultValue={u.reputation} min={0} />
                      <button className="btn btn-secondary" type="submit">
                        Save
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Curriculum Management</h2>
        <p className="muted">Create class/group/subject/chapter/topic entries directly.</p>

        <h3>Create Class</h3>
        <form action={createCurriculumItem} className="inline-form wrap">
          <input type="hidden" name="entity" value="class" />
          <input name="title" placeholder="Class 13" required />
          <input name="slug" placeholder="class-13" required />
          <input type="number" name="gradeLevel" placeholder="13" required />
          <input type="number" name="sortOrder" placeholder="13" required />
          <button className="btn btn-primary" type="submit">
            Add Class
          </button>
        </form>

        <h3>Create Group</h3>
        <form action={createCurriculumItem} className="inline-form wrap">
          <input type="hidden" name="entity" value="group" />
          <select name="classId" required>
            <option value="">Select class</option>
            {(classes as CurriculumClassRow[]).map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.title}
              </option>
            ))}
          </select>
          <input name="title" placeholder="Science" required />
          <input name="slug" placeholder="science" required />
          <input type="number" name="sortOrder" placeholder="1" required />
          <button className="btn btn-primary" type="submit">
            Add Group
          </button>
        </form>

        <h3>Create Subject</h3>
        <form action={createCurriculumItem} className="inline-form wrap">
          <input type="hidden" name="entity" value="subject" />
          <select name="groupId" required>
            <option value="">Select group</option>
            {(groups as CurriculumGroupRow[]).map((group) => (
              <option key={group.id} value={group.id}>
                {group.title} ({group.slug})
              </option>
            ))}
          </select>
          <input name="title" placeholder="Subject title" required />
          <input name="slug" placeholder="subject-slug" required />
          <input type="number" name="sortOrder" placeholder="1" required />
          <button className="btn btn-primary" type="submit">
            Add Subject
          </button>
        </form>

        <h3>Create Chapter</h3>
        <form action={createCurriculumItem} className="inline-form wrap">
          <input type="hidden" name="entity" value="chapter" />
          <select name="subjectId" required>
            <option value="">Select subject</option>
            {(subjects as CurriculumSubjectRow[]).map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.title} ({subject.slug})
              </option>
            ))}
          </select>
          <input name="title" placeholder="Chapter title" required />
          <input name="slug" placeholder="chapter-slug" required />
          <input type="number" name="chapterNo" placeholder="1" required />
          <input name="summary" placeholder="Summary" />
          <button className="btn btn-primary" type="submit">
            Add Chapter
          </button>
        </form>

        <h3>Create Topic</h3>
        <form action={createCurriculumItem} className="inline-form wrap">
          <input type="hidden" name="entity" value="topic" />
          <select name="chapterId" required>
            <option value="">Select chapter</option>
            {(chapters as CurriculumChapterRow[]).map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                {chapter.title} ({chapter.slug})
              </option>
            ))}
          </select>
          <input name="title" placeholder="Topic title" required />
          <input name="slug" placeholder="topic-slug" required />
          <input type="number" name="topicNo" placeholder="1" required />
          <input name="summary" placeholder="Summary" />
          <button className="btn btn-primary" type="submit">
            Add Topic
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Recent Reputation Events</h2>
        <ul>
          {(recentEvents as ReputationEventRow[]).map((event) => (
            <li key={event.id}>
              {new Date(event.created_at).toLocaleString()} • user {event.user_id} • {event.delta >= 0 ? '+' : ''}
              {event.delta} • {event.reason}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

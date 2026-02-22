import { createSupabaseServerClient } from '@/lib/supabase/server';
import Link from 'next/link';

export const metadata = {
    title: 'Reputation System | OCLB',
    description: 'Understand how reputation and moderation works in the Open Curriculum Library of Bangladesh.',
};

export default async function ReputationInfoPage() {
    const supabase = await createSupabaseServerClient();
    const { data: policies } = await supabase.from('reputation_policy').select('*').order('value', { ascending: false });

    const thresholds = policies?.filter((p) => p.key.endsWith('_min')) || [];
    const rewards = policies?.filter((p) => p.key.startsWith('reward_')) || [];

    return (
        <div className="page-wrap">
            <div className="breadcrumbs">
                <Link href="/">Home</Link> &raquo; <span>Reputation System</span>
            </div>

            <section className="card hero">
                <h1>OCLB Reputation System</h1>
                <p>
                    The Open Curriculum Library of Bangladesh is built on community trust.
                    To ensure content quality and accuracy, we use a gamified reputation system.
                    As you help improve the curriculum—by writing articles, editing content, or reporting mistakes—you earn reputation points.
                    Accumulating points unlocks advanced privileges.
                </p>
            </section>

            <div className="browse-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                <section className="card">
                    <h2>Earn Reputation</h2>
                    <p className="muted" style={{ marginBottom: '14px' }}>
                        Earn points when your proposals are approved or when you review others.
                    </p>
                    <div className="table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Action</th>
                                    <th style={{ textAlign: 'right' }}>Reward</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rewards.map((r) => (
                                    <tr key={r.key}>
                                        <td>
                                            <strong>{formatKeyName(r.key)}</strong>
                                            <div className="muted">{r.description}</div>
                                        </td>
                                        <td style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--brand-deep)' }}>
                                            +{r.value}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="card">
                    <h2>Trust & Privileges</h2>
                    <p className="muted" style={{ marginBottom: '14px' }}>
                        Reach these thresholds to unlock advanced abilities permanently.
                    </p>
                    <div className="table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Privilege</th>
                                    <th style={{ textAlign: 'right' }}>Points Required</th>
                                </tr>
                            </thead>
                            <tbody>
                                {thresholds.map((t) => (
                                    <tr key={t.key}>
                                        <td>
                                            <strong>{formatKeyName(t.key)}</strong>
                                            <div className="muted">{t.description}</div>
                                        </td>
                                        <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                            {t.value}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="notice" style={{ marginTop: '14px' }}>
                        <strong>Note:</strong> Users assigned the <em>Trusted Editor</em>, <em>Moderator</em>, or <em>Admin</em> roles bypass these point requirements based on account standing.
                    </div>
                </section>
            </div>

            <section className="card">
                <h2>How the Core Flow Works</h2>
                <ol className="ordered">
                    <li><strong>Students / New Users</strong>: You start with 0 points. You can read everything and submit change proposals to improve topics.</li>
                    <li><strong>Propose</strong>: When you submit an improvement (meaningful edit, new addition, or mistake fix), it goes to the review queue.</li>
                    <li><strong>Review</strong>: A trusted user or moderator reviews your proposal.</li>
                    <li><strong>Get Rewarded</strong>: If approved, the curriculum is updated instantly. Both you (for writing it) and the reviewer (for checking it) receive reputation points.</li>
                </ol>
            </section>
        </div>
    );
}

function formatKeyName(keySlug: string) {
    return keySlug
        .replace('reward_', '')
        .replace('_min', '')
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

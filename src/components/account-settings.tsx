'use client';
import { PageHeading } from './page-heading';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, authMessage } from './auth-context';
import { useSettings } from './providers';
import { SchoolPanel } from './dashboard';
import { NameEditor } from './name-editor';
import { PrivacySettings } from './privacy-settings';
import type { Student } from '@/lib/domain';

export function AccountSettings() {
  const { profile, request, refreshProfile, clearCredentials } = useAuth();
  const { ako, updateAko, motion, toggleMotion } = useSettings();
  const router = useRouter();
  const [students, setStudents] = useState<Student[] | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [confirmation, setConfirmation] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const student = profile?.role === 'student';
  useEffect(() => {
    if (profile?.role !== 'instructor') return;
    let current = true;
    setError('');
    request<{ students: Student[] }>('/api/settings')
      .then((data) => {
        if (current) setStudents(data.students);
      })
      .catch((error) => {
        if (current) setError(authMessage(error));
      });
    return () => {
      current = false;
    };
  }, [profile?.id, profile?.role, request, retry]);
  if (!profile) return null;
  const expected = student ? 'LEAVE' : profile.schoolName;
  async function depart() {
    setBusy(true);
    setDeleteError('');
    try {
      await request('/api/settings', { method: 'DELETE', body: JSON.stringify({ confirmation }) });
      clearCredentials();
      await refreshProfile();
      router.replace(`/login/${profile!.role}`);
    } catch (error) {
      setDeleteError(authMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="page-container account-settings">
      {!student && (
        <Link className="text-link" href={`/dashboard/${profile.role}`}>
          ← Back to dashboard
        </Link>
      )}
      <PageHeading
        title="Account settings"
        art="cloud"
      />
      <div className="orbit-settings">
        <nav className="orbit-filters orbit-settings-nav" aria-label="Settings sections">
          <h2>Sections</h2>
          {(student
            ? [
                ['settings-profile', 'Display name'],
                ['settings-ako', 'Ako preferences'],
                ['privacy-heading', 'Privacy and data'],
                ['settings-membership', 'Community membership'],
              ]
            : [
                ['settings-roster', 'Student roster'],
                ['privacy-heading', 'Privacy and data'],
                ['settings-membership', 'Community membership'],
              ]
          ).map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="orbit-settings-main">
          <div className="settings-layout">
            {student ? (
              <>
                <section className="settings-card" id="settings-profile">
                  <h2>Display name</h2>
                  <p>Your full name appears on your instructor’s student roster.</p>
                  <NameEditor member={profile} own />
                </section>
                <section className="settings-card" id="settings-ako">
                  <h2>Ako preferences</h2>
                  <p>These settings apply in this browser. Drag Ako to keep him in one spot.</p>
                  <label className="settings-toggle">
                    <span>
                      <strong>Show Ako</strong>
                      <small>Keep your little lab buddy on screen.</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={ako.visible}
                      onChange={(event) => updateAko({ visible: event.target.checked })}
                    />
                  </label>
                  <label className="settings-toggle">
                    <span>
                      <strong>Encouragement</strong>
                      <small>Occasional pep talks in a text bubble.</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={!ako.muted}
                      onChange={(event) => updateAko({ muted: !event.target.checked })}
                    />
                  </label>
                  <label className="settings-toggle">
                    <span>
                      <strong>Anchor in place</strong>
                      <small>Stay where you put him. Snacks come to him.</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={ako.anchored}
                      onChange={(event) => updateAko({ anchored: event.target.checked })}
                    />
                  </label>
                  <label className="settings-toggle">
                    <span>
                      <strong>Animations</strong>
                      <small>
                        Site-wide motion. Your device’s reduced-motion preference still applies.
                      </small>
                    </span>
                    <input type="checkbox" checked={motion} onChange={toggleMotion} />
                  </label>
                </section>
              </>
            ) : (
              <>
                <SchoolPanel />
                <section className="settings-card" id="settings-roster">
                  <h2>Student roster</h2>
                  <p>Update full names for students in your own community.</p>
                  {error ? (
                    <div>
                      <p role="alert" className="form-error">
                        {error}
                      </p>
                      <button className="text-link" onClick={() => setRetry((value) => value + 1)}>
                        Try again
                      </button>
                    </div>
                  ) : students === null ? (
                    <p role="status">Loading students…</p>
                  ) : students.length ? (
                    students.map((member) => <NameEditor key={member.id} member={member} />)
                  ) : (
                    <p>No students have joined yet. Share your joining password to invite them.</p>
                  )}
                </section>
              </>
            )}
            <PrivacySettings />
          </div>
          <section className="settings-card settings-danger" id="settings-membership">
            <h2>{student ? 'Leave this community' : 'Delete this community'}</h2>
            <p>
              <strong>{profile.schoolCommunityName || profile.schoolName}</strong>,{' '}
              {profile.schoolName}
            </p>
            <p>
              {student
                ? 'Leaving removes you from this roster and clears its assignments. Your sign-in account and personal study progress are kept so you can join again with a community password. To erase them, use Delete my account above.'
                : 'Deleting this campus community revokes access for all of its students and instructors and clears its assignments. Sign-in accounts and personal study progress are kept; each member can erase theirs with Delete my account. Other campuses are unaffected.'}
            </p>
            {!confirming ? (
              <button className="button button-glass" onClick={() => setConfirming(true)}>
                {student ? 'Leave community' : 'Delete community'}
              </button>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void depart();
                }}
              >
                <label htmlFor="confirm-community">
                  Type <strong>{expected}</strong> to confirm
                </label>
                <input
                  id="confirm-community"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  autoComplete="off"
                />
                <div className="account-actions">
                  <button
                    className="button button-primary"
                    disabled={busy || confirmation !== expected}
                  >
                    {busy ? 'Updating…' : student ? 'Confirm leave' : 'Permanently close community'}
                  </button>
                  <button
                    type="button"
                    className="text-link"
                    disabled={busy}
                    onClick={() => {
                      setConfirming(false);
                      setConfirmation('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {deleteError && (
              <p role="alert" className="form-error">
                {deleteError}
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, authMessage } from './auth-context';

/** Visibility, data download and account deletion: the member's privacy rights in one place. */
export function PrivacySettings() {
  const { profile, user, request, logOut } = useAuth();
  const router = useRouter();
  const student = profile?.role === 'student';
  const [visible, setVisible] = useState<boolean | null>(null);
  const [visibilityError, setVisibilityError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!student) return;
    let current = true;
    request<{ publicProfile: boolean }>('/api/account')
      .then((data) => current && setVisible(data.publicProfile))
      .catch((error) => current && setVisibilityError(authMessage(error)));
    return () => {
      current = false;
    };
  }, [student, request]);

  async function changeVisibility(next: boolean) {
    setVisibilityError('');
    const previous = visible;
    setVisible(next);
    try {
      await request('/api/account', {
        method: 'PATCH',
        body: JSON.stringify({ publicProfile: next }),
      });
    } catch (error) {
      setVisible(previous);
      setVisibilityError(authMessage(error));
    }
  }

  async function downloadData() {
    if (!user) return;
    setExporting(true);
    setExportError('');
    try {
      const response = await fetch('/api/account?export=1', {
        headers: { Authorization: `Bearer ${await user.getIdToken()}` },
        cache: 'no-store',
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || 'Your data could not be downloaded. Please try again.');
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = 'akoizo-my-data.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setExportError(authMessage(error));
    } finally {
      setExporting(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    setDeleteError('');
    try {
      await request('/api/account', {
        method: 'DELETE',
        body: JSON.stringify({ confirmation }),
      });
      await logOut().catch(() => undefined);
      router.replace('/?account=deleted');
    } catch (error) {
      setDeleteError(authMessage(error));
      setDeleting(false);
    }
  }

  if (!profile) return null;
  return (
    <section className="settings-card" aria-labelledby="privacy-heading">
      <span className="eyebrow">PRIVACY &amp; YOUR DATA</span>
      <h2 id="privacy-heading">Your information, your call.</h2>
      <p>
        Akoizo is free and never sells, rents or advertises with your information. Read the{' '}
        <Link className="text-link" href="/privacy">
          Privacy Policy
        </Link>{' '}
        for the full details.
      </p>
      {student && (
        <>
          <label className="settings-toggle">
            <span>
              <strong>Show me to other schools</strong>
              <small>
                Off by default. When on, your first name, last initial, school community and ranked
                results appear on the public leaderboard and in the student directory for other
                schools. Classmates in your own community always see you. If you are under 13, ask a
                parent or guardian first.
              </small>
            </span>
            <input
              type="checkbox"
              checked={visible === true}
              disabled={visible === null}
              onChange={(event) => void changeVisibility(event.target.checked)}
            />
          </label>
          {visibilityError && (
            <p role="alert" className="form-error">
              {visibilityError}
            </p>
          )}
        </>
      )}
      <div className="account-actions">
        <button
          type="button"
          className="button button-glass"
          onClick={() => void downloadData()}
          disabled={exporting}
        >
          {exporting ? 'Preparing…' : 'Download my data'}
        </button>
      </div>
      {exportError && (
        <p role="alert" className="form-error">
          {exportError}
        </p>
      )}
      <h3 style={{ marginTop: '2rem' }}>Delete my account</h3>
      <p>
        {student
          ? 'Permanently deletes your sign-in account and everything Akoizo stores about you: progress, scores, answers, notes, attendance and assignments. Study materials you published to the shared library stay, without your name. This cannot be undone.'
          : 'Permanently deletes your sign-in account and personal details. Assignments, tests and workshops you created stay with your school community without your name, so students keep their work. This cannot be undone.'}
      </p>
      {!confirming ? (
        <button type="button" className="button button-glass" onClick={() => setConfirming(true)}>
          Delete my account
        </button>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void deleteAccount();
          }}
        >
          <label htmlFor="confirm-account-delete">
            Type <strong>DELETE</strong> to confirm
          </label>
          <input
            id="confirm-account-delete"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
          />
          <div className="account-actions">
            <button
              className="button button-primary"
              disabled={deleting || confirmation !== 'DELETE'}
            >
              {deleting ? 'Deleting…' : 'Permanently delete my account'}
            </button>
            <button
              type="button"
              className="text-link"
              disabled={deleting}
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
  );
}

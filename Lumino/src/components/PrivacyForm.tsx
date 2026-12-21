'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PrivacySettingsRecord } from '@/lib/validation/identity';

export function PrivacyForm({ initial }: { initial: PrivacySettingsRecord }) {
  const router = useRouter();
  const [state, setState] = useState<PrivacySettingsRecord>(initial);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('');
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/privacy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not save privacy settings.');
        return;
      }
      setStatus('Privacy preferences saved.');
      router.refresh();
    } catch {
      setError('Network error while saving preferences.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="lumio-card space-y-5 p-6">
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={state.showPublicProfile}
          onChange={(e) => setState({ ...state, showPublicProfile: e.target.checked })}
          className="mt-1 h-4 w-4 accent-teal"
        />
        <span>
          <strong className="block text-sm">Show public learner profile</strong>
          <span className="text-xs text-muted">
            Only display name, username, bio, and skills appear. Email and course history remain
            private.
          </span>
        </span>
      </label>

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={state.showPublicAchievements}
          onChange={(e) => setState({ ...state, showPublicAchievements: e.target.checked })}
          className="mt-1 h-4 w-4 accent-teal"
        />
        <span>
          <strong className="block text-sm">Show public achievements</strong>
          <span className="text-xs text-muted">Display earned badges on your public profile.</span>
        </span>
      </label>

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={state.leaderboardOptIn}
          onChange={(e) => setState({ ...state, leaderboardOptIn: e.target.checked })}
          className="mt-1 h-4 w-4 accent-teal"
        />
        <span>
          <strong className="block text-sm">Opt into public leaderboards</strong>
          <span className="text-xs text-muted">Off by default until you explicitly enable it.</span>
        </span>
      </label>

      <div>
        <label htmlFor="dm-policy" className="block text-sm font-bold">
          Who can message you (when DMs launch in Milestone 9)
        </label>
        <select
          id="dm-policy"
          value={state.dmPolicy}
          onChange={(e) =>
            setState({
              ...state,
              dmPolicy: e.target.value as PrivacySettingsRecord['dmPolicy'],
            })
          }
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
        >
          <option value="nobody">Nobody</option>
          <option value="following">Learners I follow</option>
          <option value="everyone">Everyone (with request limits)</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border-2 border-ink bg-coral/20 px-3 py-2 text-sm font-semibold">
          {error}
        </p>
      )}
      {status && (
        <p role="status" aria-live="polite" className="rounded-xl border-2 border-ink bg-teal-soft px-3 py-2 text-sm font-semibold">
          {status}
        </p>
      )}

      <button type="submit" disabled={saving} className="lumio-btn bg-teal px-5 py-2.5 text-sm text-white">
        {saving ? 'Saving…' : 'Save privacy settings'}
      </button>
    </form>
  );
}

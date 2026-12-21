'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PrivateProfileRecord } from '@/lib/validation/identity';

export function ProfileForm({ initial }: { initial: PrivateProfileRecord }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [username, setUsername] = useState(initial.username);
  const [bio, setBio] = useState(initial.bio);
  const [skillsText, setSkillsText] = useState(initial.skills.join(', '));
  const [timezone, setTimezone] = useState(initial.timezone);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('');
    setError('');
    setSaving(true);
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, username, bio, skills, timezone }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not save profile.');
        return;
      }
      setStatus('Profile saved.');
      router.refresh();
    } catch {
      setError('Network error while saving profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="lumio-card space-y-4 p-6">
      <div>
        <label htmlFor="pf-name" className="block text-sm font-bold">
          Display name
        </label>
        <input
          id="pf-name"
          type="text"
          required
          minLength={2}
          maxLength={80}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="pf-username" className="block text-sm font-bold">
          Username
        </label>
        <input
          id="pf-username"
          type="text"
          required
          pattern="[a-z0-9][a-z0-9_\-]{2,29}"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="pf-bio" className="block text-sm font-bold">
          Short bio (optional, max 400 chars)
        </label>
        <textarea
          id="pf-bio"
          rows={3}
          maxLength={400}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="pf-skills" className="block text-sm font-bold">
          Skills (comma-separated, up to 12)
        </label>
        <input
          id="pf-skills"
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Python, HTML, CSS"
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="pf-tz" className="block text-sm font-bold">
          Timezone (for daily streak boundaries)
        </label>
        <input
          id="pf-tz"
          type="text"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          placeholder="Asia/Kolkata"
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
        />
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

      <button type="submit" disabled={saving} className="lumio-btn bg-coral px-5 py-2.5 text-sm text-ink">
        {saving ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  );
}

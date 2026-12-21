'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, username, email, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        requiresVerification?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Could not create account.');
        return;
      }
      if (data.requiresVerification) {
        setMessage(data.message ?? 'Check your email to verify your account.');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="lumio-card mx-auto max-w-md p-7">
      <h1 className="font-display text-3xl font-extrabold">Create your account</h1>
      <p className="mt-1 text-sm text-muted">
        Your public profile stays hidden until you choose to share it in Privacy Settings.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="reg-name" className="block text-sm font-bold">
            Display name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Aarav Mehta"
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="reg-username" className="block text-sm font-bold">
            Public username
          </label>
          <input
            id="reg-username"
            type="text"
            required
            pattern="[a-z0-9][a-z0-9_\-]{2,29}"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            placeholder="aarav_learns"
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
          />
          <p className="mt-1 text-xs text-muted">Lowercase letters, numbers, - or _ (3–30 chars).</p>
        </div>
        <div>
          <label htmlFor="reg-email" className="block text-sm font-bold">
            Email (always kept private)
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="reg-password" className="block text-sm font-bold">
            Password (min 8 characters)
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border-2 border-ink bg-coral/20 px-3 py-2 text-sm font-semibold text-ink">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-xl border-2 border-ink bg-teal-soft px-3 py-2 text-sm font-semibold text-ink">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="lumio-btn w-full bg-coral py-3 text-sm text-ink"
        >
          {loading ? 'Creating account…' : 'Sign up'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-teal underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

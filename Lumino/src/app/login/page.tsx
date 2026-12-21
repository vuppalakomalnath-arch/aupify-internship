'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Invalid email or password.');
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
      <h1 className="font-display text-3xl font-extrabold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Log in to continue your LUMIO learning quests.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-bold">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="login-password" className="block text-sm font-bold">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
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

        <button
          type="submit"
          disabled={loading}
          className="lumio-btn w-full bg-coral py-3 text-sm text-ink"
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        New to LUMIO?{' '}
        <Link href="/register" className="font-bold text-teal underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

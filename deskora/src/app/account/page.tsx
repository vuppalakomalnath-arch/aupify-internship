'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { listGuestWorkspaces } from '@/features/workspace-studio/serialization/workspaceStorage';
import { LogOut, Package, Save, Upload } from 'lucide-react';

interface UserInfo {
  id: string;
  email: string;
  displayName: string;
  role?: 'customer' | 'admin';
}

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'signin';

  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'signin' | 'signup'>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [guestCount, setGuestCount] = useState(0);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'signup' || tab === 'signin') {
      queueMicrotask(() => setMode(tab));
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { user: UserInfo | null }) => {
        if (!active) return;
        setGuestCount(listGuestWorkspaces().length);
        setUser(d.user);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: mode,
        email,
        password,
        displayName: mode === 'signup' ? displayName : undefined,
      }),
    });
    const body = (await res.json()) as { user?: UserInfo; error?: string };
    if (!res.ok || !body.user) {
      setError(body.error ?? 'Authentication failed.');
      return;
    }
    setUser(body.user);
    setPassword('');
    setStatus(mode === 'signup' ? 'Welcome to DESKORA — your account is ready.' : 'Signed in.');

    const guestList = listGuestWorkspaces();
    if (guestList.length > 0) {
      const mRes = await fetch('/api/workspaces/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestWorkspaces: guestList }),
      });
      if (mRes.ok) {
        const mBody = (await mRes.json()) as {
          report: { imported: number; duplicated: number; skippedInvalid: number };
        };
        setStatus(
          `Signed in · Synced workspaces: ${mBody.report.imported} added, ${mBody.report.duplicated} already up to date.`,
        );
      }
    }
  }

  async function handleSignOut() {
    await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'signout' }),
    });
    setUser(null);
    setStatus('Signed out.');
  }

  async function handleManualMerge() {
    const guestList = listGuestWorkspaces();
    if (guestList.length === 0) return;
    const res = await fetch('/api/workspaces/merge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestWorkspaces: guestList }),
    });
    if (res.ok) {
      const body = (await res.json()) as {
        report: { imported: number; duplicated: number; skippedInvalid: number };
      };
      setStatus(
        `Sync complete: ${body.report.imported} imported, ${body.report.duplicated} already synced.`,
      );
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading account…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
          DESKORA Account
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--ink)]">
          {user ? `Hello, ${user.displayName}` : mode === 'signup' ? 'Create your account' : 'Log in to DESKORA'}
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Save your custom workspaces, track orders, and generate shareable layout links.
        </p>
      </div>

      {status && (
        <div className="rounded-xl bg-[var(--success-bg)] px-4 py-3 text-sm text-[var(--success)]">
          {status}
        </div>
      )}

      {user ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/account/workspaces"
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:border-[var(--accent)]"
            >
              <Save className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="mt-3 font-serif text-xl font-medium">Saved Workspaces</h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Reopen, rename, duplicate, delete, share read-only links, or add to cart.
              </p>
            </Link>
            <Link
              href="/account/orders"
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:border-[var(--accent)]"
            >
              <Package className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="mt-3 font-serif text-xl font-medium">Order History</h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Review past order confirmations and itemized snapshots.
              </p>
            </Link>
            {user.role === 'admin' && (
              <Link
                href="/admin/orders"
                className="rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent-soft)]/50 p-6 transition hover:bg-[var(--accent-soft)]"
              >
                <Package className="h-5 w-5 text-[var(--accent)]" />
                <h2 className="mt-3 font-serif text-xl font-medium text-[var(--accent)]">
                  Admin Dashboard
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Manage order statuses and live variant inventory.
                </p>
              </Link>
            )}
          </div>

          {guestCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-xs">
              <span>{guestCount} saved workspace(s) found on this browser.</span>
              <button
                type="button"
                onClick={handleManualMerge}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 font-semibold text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                Sync to account
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2 text-xs font-medium text-[var(--ink)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          <form
            onSubmit={handleAuth}
            className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
          >
            <div className="flex gap-2 rounded-full bg-[var(--bg-subtle)] p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={
                  mode === 'signin'
                    ? 'flex-1 rounded-full bg-[var(--bg-elevated)] py-1.5 text-[var(--ink)] shadow-sm'
                    : 'flex-1 py-1.5 text-[var(--ink-muted)]'
                }
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={
                  mode === 'signup'
                    ? 'flex-1 rounded-full bg-[var(--bg-elevated)] py-1.5 text-[var(--ink)] shadow-sm'
                    : 'flex-1 py-1.5 text-[var(--ink-muted)]'
                }
              >
                Sign up
              </button>
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="displayName" className="block text-xs font-medium">
                  Full name
                </label>
                <input
                  id="displayName"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="authEmail" className="block text-xs font-medium">
                Email
              </label>
              <input
                id="authEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="authPassword" className="block text-xs font-medium">
                Password (min 8 characters)
              </label>
              <input
                id="authPassword"
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              {mode === 'signup' ? 'Create account' : 'Log in'}
            </button>
          </form>

          <div className="space-y-4">
            <Link
              href="/account/workspaces"
              className="block rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)]"
            >
              <Save className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="mt-3 font-serif text-lg font-medium">Saved Workspaces</h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {guestCount > 0
                  ? `${guestCount} workspace(s) ready on this browser.`
                  : 'Browse and reopen your saved layouts.'}
              </p>
            </Link>
            <Link
              href="/account/orders"
              className="block rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)]"
            >
              <Package className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="mt-3 font-serif text-lg font-medium">Order History</h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Track recent order confirmations placed from your account.
              </p>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
          Loading account…
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}

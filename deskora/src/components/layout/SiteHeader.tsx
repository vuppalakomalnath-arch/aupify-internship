'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '@/components/shared/CartProvider';
import { cn } from '@/lib/utilities/format';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/inspiration', label: 'Inspiration' },
  { href: '/workspace', label: 'Build Workspace' },
  { href: '/guides', label: 'Guides' },
];

interface HeaderUser {
  id: string;
  email: string;
  displayName: string;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { cart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { user: HeaderUser | null }) => {
        if (active) setUser(d.user);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleSignOut() {
    await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'signout' }),
    });
    setUser(null);
    setMenuOpen(false);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[var(--ink)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/deskora-mark.svg"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-md"
          />
          <span className="font-serif tracking-wide">DESKORA</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'whitespace-nowrap text-sm font-medium transition-colors',
                  active
                    ? 'text-[var(--accent)] underline decoration-2 underline-offset-8'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
              >
                <User className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span className="max-w-[110px] truncate">{user.displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/account?tab=signin"
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-subtle)]"
              >
                Log in
              </Link>
              <Link
                href="/account?tab=signup"
                className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
              >
                Sign up
              </Link>
            </div>
          )}

          <Link
            href="/workspace/discover"
            className="hidden whitespace-nowrap rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-[var(--accent-hover)] sm:inline-flex"
          >
            Design My Workspace
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart (${cart.itemCount} items)`}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--border-strong)]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">{cart.itemCount}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] xl:hidden"
          >
            {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-4 xl:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/account/workspaces"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)]"
            >
              Saved Workspaces
            </Link>
            {user ? (
              <>
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg-subtle)]"
                >
                  Account ({user.displayName})
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-md px-3 py-2 text-left text-sm font-medium text-[var(--danger)] hover:bg-[var(--bg-subtle)]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-1 grid grid-cols-2 gap-2">
                <Link
                  href="/account?tab=signin"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-[var(--border-strong)] py-2 text-center text-xs font-semibold text-[var(--ink)]"
                >
                  Log in
                </Link>
                <Link
                  href="/account?tab=signup"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-[var(--accent)] py-2 text-center text-xs font-semibold text-[var(--accent)]"
                >
                  Sign up
                </Link>
              </div>
            )}
            <Link
              href="/workspace/discover"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex justify-center rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Design My Workspace
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Sun, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  isAuthenticated: boolean;
  displayName: string | null;
}

export function Navbar({ isAuthenticated, displayName }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = isAuthenticated
    ? [
        { href: '/dashboard', label: 'Quests' },
        { href: '/courses', label: 'Courses' },
        { href: '/playground', label: 'Code Lab' },
        { href: '/community', label: 'Community' },
        { href: '/achievements', label: 'Badges' },
        { href: '/instructor', label: 'Teach' },
        { href: '/settings/privacy', label: 'Privacy' },
      ]
    : [
        { href: '/', label: 'Home' },
        { href: '/courses', label: 'Courses' },
        { href: '/playground', label: 'Code Lab' },
        { href: '/community', label: 'Community' },
        { href: '/login', label: 'Log in' },
        { href: '/register', label: 'Sign up' },
      ];

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setMobileOpen(false);
      router.push('/');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-3 z-30 px-3">
      <div className="mx-auto flex max-w-fit flex-col items-center">
        <nav
          aria-label="Primary navigation"
          className="lumio-pill-nav flex w-full min-w-[290px] items-center justify-between gap-2 px-2.5 py-1.5 md:w-auto"
        >
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-display text-base font-extrabold text-ink"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-amber-soft">
              <Sun className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
            </span>
            <span>LUMIO</span>
          </Link>

          {/* Desktop horizontal pill links */}
          <div className="hidden items-center gap-0.5 md:flex">
            {navItems.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-bold transition-colors ${
                    active
                      ? 'bg-coral text-ink'
                      : 'text-muted hover:bg-amber-soft/70 hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {isAuthenticated && (
            <div className="hidden shrink-0 items-center gap-2 border-l-2 border-ink/15 pl-2 md:flex">
              {displayName && (
                <Link
                  href="/settings/profile"
                  className="hidden text-xs font-bold text-muted hover:text-ink lg:inline"
                >
                  {displayName}
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-cream disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{signingOut ? 'Exiting…' : 'Log out'}</span>
              </button>
            </div>
          )}

          {/* Mobile menu toggle — zero horizontal scrollbar clipping */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-amber-soft px-3 py-1 text-xs font-bold text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{mobileOpen ? 'Close' : 'Menu'}</span>
          </button>
        </nav>

        {mobileOpen && (
          <div className="lumio-card mt-2 w-[min(340px,92vw)] space-y-1 p-3 md:hidden">
            {navItems.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-bold ${
                    active ? 'bg-coral text-ink' : 'text-ink hover:bg-amber-soft/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {isAuthenticated && (
              <div className="mt-2 border-t-2 border-ink/10 pt-2">
                <Link
                  href="/settings/profile"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-bold text-muted hover:bg-cream"
                >
                  Profile ({displayName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="lumio-btn mt-1 w-full bg-white py-2 text-xs text-ink"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {signingOut ? 'Exiting…' : 'Log out'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <p className="font-serif text-xl font-semibold tracking-wide text-[var(--ink)]">
              DESKORA
            </p>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
              Design your space. Build your productivity. Guided workspace discovery,
              curated room presets, interactive 3D planning, and thoughtfully proportioned
              desk essentials.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[var(--ink)]">Explore</p>
            <ul className="space-y-2 text-[var(--ink-muted)]">
              <li><Link href="/shop" className="hover:text-[var(--ink)]">Shop Collection</Link></li>
              <li><Link href="/inspiration" className="hover:text-[var(--ink)]">Workspace Inspiration</Link></li>
              <li><Link href="/workspace/discover" className="hover:text-[var(--ink)]">Start Discovery</Link></li>
              <li><Link href="/studio/starter" className="hover:text-[var(--ink)]">3D Desk Studio</Link></li>
              <li><Link href="/guides" className="hover:text-[var(--ink)]">Workspace Guides</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[var(--ink)]">Information</p>
            <ul className="space-y-2 text-[var(--ink-muted)]">
              <li><Link href="/about" className="hover:text-[var(--ink)]">About DESKORA</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--ink)]">Contact</Link></li>
              <li><Link href="/shipping-returns" className="hover:text-[var(--ink)]">Shipping &amp; Returns</Link></li>
              <li><Link href="/privacy" className="hover:text-[var(--ink)]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--ink)]">Terms of Use</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--ink-subtle)] sm:flex-row">
          <p>© {new Date().getFullYear()} DESKORA. All rights reserved.</p>
          <p>Order requests do not charge payment cards online.</p>
        </div>
      </div>
    </footer>
  );
}

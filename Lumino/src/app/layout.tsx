import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { getActiveSession } from '@/lib/auth/session';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-bricolage',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: {
    default: 'LUMIO — Learn. Practice. Achieve. Connect.',
    template: '%s · LUMIO',
  },
  description:
    'An individual learning platform combining structured courses, hands-on coding practice, server-verified progress, gamification, and a privacy-conscious learner community.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getActiveSession();

  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen font-sans antialiased bg-cream text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to main content
        </a>
        <Navbar
          isAuthenticated={Boolean(session)}
          displayName={session?.profile.displayName ?? null}
        />
        <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="mt-16 border-t-2 border-ink/10 py-8 text-center text-sm text-muted">
          <p className="font-medium text-ink">LUMIO · Learn. Practice. Achieve. Connect.</p>
          <p className="mt-1">Individual learning platform · Privacy protected by default.</p>
        </footer>
      </body>
    </html>
  );
}

import { notFound } from 'next/navigation';
import { Award } from 'lucide-react';
import { readPlatform } from '@/lib/data/platformStore';

export const dynamic = 'force-dynamic';

/**
 * Public minimal certificate verification page.
 * NEVER exposes email, auth user ID, or private learning history.
 */
export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ verificationId: string }>;
}) {
  const { verificationId } = await params;
  const state = await readPlatform();
  const cert = state.certificates.find((c) => c.verificationId === verificationId);
  if (!cert) notFound();

  return (
    <div className="lumio-card mx-auto max-w-xl bg-amber-soft/35 p-8 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-teal-soft">
        <Award className="h-7 w-7 text-teal" aria-hidden="true" />
      </div>
      <span className="mt-4 inline-block rounded-full border-2 border-ink bg-white px-3 py-0.5 text-xs font-bold">
        {cert.revokedAt ? 'Revoked Certificate' : 'Verified Certificate'}
      </span>
      <h1 className="mt-3 font-display text-3xl font-extrabold">{cert.courseTitleSnapshot}</h1>
      <p className="mt-2 text-sm text-muted">Awarded to</p>
      <p className="font-display text-2xl font-extrabold">{cert.displayNameSnapshot}</p>
      <div className="mt-6 space-y-1 border-t-2 border-ink/10 pt-4 text-xs text-muted">
        <p>Issuer: {cert.issuerNameSnapshot}</p>
        <p>Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
        <p className="font-mono font-bold text-ink">{cert.verificationId}</p>
      </div>
    </div>
  );
}

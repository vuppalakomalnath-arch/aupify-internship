import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StudioShell } from '@/features/workspace-studio/StudioShell';

export const metadata: Metadata = {
  title: 'DESKORA Studio — Interactive 3D Workspace Builder',
  description:
    'Arrange metric desks, chairs, monitors, lighting and accessories in 3D or 2D fallback mode and add directly to cart.',
};

export default async function StudioPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center text-sm text-[var(--ink-muted)]">
          Loading Studio…
        </div>
      }
    >
      <StudioShell workspaceId={workspaceId} />
    </Suspense>
  );
}

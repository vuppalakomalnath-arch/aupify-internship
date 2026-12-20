import type { Metadata } from 'next';
import { DiscoverWizard } from '@/features/discover/DiscoverWizard';

export const metadata: Metadata = {
  title: 'Discover Your Workspace — DESKORA',
  description:
    'Five quick steps to capture your role, space, budget and existing equipment for deterministic desk recommendations.',
};

export default function DiscoverPage() {
  return <DiscoverWizard />;
}

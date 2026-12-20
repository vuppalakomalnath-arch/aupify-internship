import type { Metadata } from 'next';
import { RecommendationsView } from '@/features/recommendations/RecommendationsView';

export const metadata: Metadata = {
  title: 'Workspace Recommendations — DESKORA',
  description:
    'Deterministic, transparent workspace product recommendations tailored to your space, roles, and budget.',
};

export default function RecommendationsPage() {
  return <RecommendationsView />;
}

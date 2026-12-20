import type { Metadata } from 'next';
import { InspirationClient } from '@/features/inspiration/InspirationClient';

export const metadata: Metadata = {
  title: 'Workspace Inspiration — DESKORA',
  description:
    'Explore 9 complete real-room workspace setups for students, developers, video editors, designers, creators, remote workers, gamers, architects and founders.',
};

export default function InspirationPage() {
  return <InspirationClient />;
}

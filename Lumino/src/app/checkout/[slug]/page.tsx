import { notFound, redirect } from 'next/navigation';
import { getActiveSession } from '@/lib/auth/session';
import { getRazorpayMode } from '@/lib/commerce/razorpay';
import { readPlatform } from '@/lib/data/platformStore';
import { CheckoutClient } from '@/components/CheckoutClient';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  const { slug } = await params;
  const state = await readPlatform();
  const course = state.courses.find((c) => c.slug === slug && c.status === 'published');
  if (!course) notFound();

  return (
    <CheckoutClient
      courseId={course.id}
      courseSlug={course.slug}
      courseTitle={course.title}
      priceMinor={course.priceMinor}
      razorpayMode={getRazorpayMode()}
      userName={session.profile.displayName}
      userEmail={session.profile.email}
    />
  );
}

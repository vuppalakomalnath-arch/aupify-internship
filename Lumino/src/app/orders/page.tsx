import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getActiveSession } from '@/lib/auth/session';
import { readPlatform } from '@/lib/data/platformStore';
import { formatInrMinor } from '@/lib/gamification/engine';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const session = await getActiveSession();
  if (!session) redirect('/login');

  const state = await readPlatform();
  const orders = state.orders.filter((o) => o.userId === session.profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Order History</h1>
        <p className="mt-1 text-sm text-muted">
          Immutable snapshots of your demo orders and unlocked courses.
        </p>
      </div>
      {orders.length === 0 ? (
        <div className="lumio-card p-8 text-center">
          <p className="font-display text-lg font-bold">No orders yet</p>
          <Link href="/courses" className="lumio-btn mt-4 bg-coral px-4 py-2 text-sm text-ink">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="lumio-card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="font-display text-base">{order.orderRef}</strong>
                  <span className="rounded-full border-2 border-ink bg-amber-soft px-2.5 py-0.5 text-xs font-bold">
                    {order.status} ({order.mode})
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {order.items.map((i) => i.courseTitle).join(', ')}
                </p>
                {order.providerPaymentId && (
                  <p className="font-mono text-xs text-muted">
                    Payment ID: {order.providerPaymentId}
                  </p>
                )}
                <p className="text-xs text-muted">{order.createdAt.slice(0, 10)}</p>
              </div>
              <div className="font-display text-xl font-extrabold">
                {formatInrMinor(order.totalMinor)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

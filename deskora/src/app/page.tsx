import Link from 'next/link';
import { ArrowRight, Box, Compass, ListChecks, Save, ShoppingBag } from 'lucide-react';
import { PRODUCTS } from '@/data/products/catalog';
import { WORKSPACE_PRESETS } from '@/data/presets/presets';
import { GUIDES } from '@/data/guides/guides';
import { ProductCard } from '@/components/products/ProductCard';
import { formatINR } from '@/lib/utilities/format';

const STAGES = [
  {
    num: '01',
    title: 'Discover',
    desc: 'Share your role, room dimensions, budget in INR, and gear you already own.',
    href: '/workspace/discover',
    icon: Compass,
  },
  {
    num: '02',
    title: 'Recommend',
    desc: 'Clear recommendations tailored to your space, role, existing gear, and budget.',
    href: '/workspace/recommendations',
    icon: ListChecks,
  },
  {
    num: '03',
    title: 'Design in 3D',
    desc: 'Arrange true-scale desks, displays, lighting and storage in your browser.',
    href: '/studio/starter',
    icon: Box,
  },
  {
    num: '04',
    title: 'Shop',
    desc: 'Every placed object links directly to its finish variant, specs, and cart.',
    href: '/shop',
    icon: ShoppingBag,
  },
  {
    num: '05',
    title: 'Save',
    desc: 'Keep drafts locally or sign in to save, duplicate, rename and share read-only links.',
    href: '/account/workspaces',
    icon: Save,
  },
];

export default function HomePage() {
  const featuredProducts = PRODUCTS.slice(0, 8);
  const featuredPresets = WORKSPACE_PRESETS.slice(0, 4);
  const featuredGuides = GUIDES.slice(0, 3);

  return (
    <div>
      {/* Editorial Asymmetric Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-medium tracking-wide text-[var(--accent)]">
              Workspace discovery · 3D studio · Curated essentials
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.5rem]">
              Design your space. Build your productivity.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              Not sure how to size a desk, place a monitor, or pick gear that actually fits
              your room? DESKORA walks you from quick discovery questions to an interactive
              3D workspace and a ready-to-order catalog cart.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/workspace/discover"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
              >
                Design My Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/studio/starter"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--ink)]"
              >
                Open 3D Studio
              </Link>
              <Link
                href="/shop"
                className="px-2 py-2 text-sm font-medium text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink)]"
              >
                Browse 30 products
              </Link>
            </div>
            <p className="text-xs text-[var(--ink-subtle)]">
              Tailored setups · Interactive 3D room planner · Real-dimension furniture
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/inspiration/hero-editorial.jpg"
                alt="Sunlit warm wood DESKORA studio workspace with oak desk, matte monitor, forest-green brass lamp, plant and chair"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Five Connected Stages */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-elevated)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                How DESKORA works
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)]">
                Five calm, connected stages
              </h2>
            </div>
            <Link
              href="/workspace"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Start the guided flow →
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <Link
                  key={stage.num}
                  href={stage.href}
                  className="group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 transition hover:border-[var(--accent)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[var(--ink-subtle)]">{stage.num}</span>
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {stage.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workspace Inspiration Presets */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Role-based starter rooms
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)]">
              Workspace Inspiration
            </h2>
          </div>
          <Link href="/inspiration" className="text-sm font-medium text-[var(--accent)] hover:underline">
            View all 9 starter setups →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {featuredPresets.map((preset) => (
            <article
              key={preset.id}
              className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg-subtle)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preset.thumbnailUrl}
                  alt={preset.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-subtle)]">
                  <span className="uppercase tracking-wider">{preset.spaceTier} space</span>
                  <span className="tabular-nums">
                    {formatINR(preset.estimatedMinPaise)} – {formatINR(preset.estimatedMaxPaise)}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-medium text-[var(--ink)]">
                  {preset.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {preset.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/studio/starter?preset=${preset.slug}`}
                    className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Customize in 3D
                  </Link>
                  <Link
                    href="/workspace/discover"
                    className="rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    Tailor to my room
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Curated Collection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)]">
              Quiet essentials for your desk
            </h2>
          </div>
          <Link href="/shop" className="text-sm font-medium text-[var(--accent)] hover:underline">
            Explore all 30 items →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Original Guides */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Practical field guides
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[var(--ink)]">
              Desk planning guides
            </h2>
          </div>
          <Link href="/guides" className="text-sm font-medium text-[var(--accent)] hover:underline">
            Read all 6 guides →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {featuredGuides.map((g) => (
            <Link
              key={g.id}
              href={`/guides/${g.slug}`}
              className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 transition hover:border-[var(--accent)]"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
                {g.readingTimeMinutes} min read · Updated {g.updatedAt}
              </p>
              <h3 className="mt-3 font-serif text-lg font-medium text-[var(--ink)]">
                {g.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                {g.directAnswer}
              </p>
              <span className="mt-auto pt-4 text-xs font-semibold text-[var(--accent)]">
                Read guide →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

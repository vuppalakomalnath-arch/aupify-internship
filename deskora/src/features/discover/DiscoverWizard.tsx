'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utilities/format';
import type {
  AreaTier,
  BudgetTier,
  DeskSizePref,
  DisplayPref,
  Handedness,
  LightingPref,
  StoragePref,
  StylePref,
  UserRoleKey,
  WorkspaceProfile,
} from '@/types/domain';

export const PROFILE_STORAGE_KEY = 'deskora_discover_profile_v1';

const ROLE_OPTIONS: Array<{ key: UserRoleKey; label: string }> = [
  { key: 'student', label: 'Student' },
  { key: 'developer', label: 'Software developer' },
  { key: 'video-editor', label: 'Video editor' },
  { key: 'designer', label: 'Graphic / UI / UX designer' },
  { key: 'content-creator', label: 'Content creator' },
  { key: 'remote-employee', label: 'Remote employee' },
  { key: 'entrepreneur', label: 'Entrepreneur / business owner' },
  { key: 'gamer', label: 'Gamer' },
  { key: 'architect-engineer', label: 'Architect / engineer' },
  { key: 'other', label: 'Other (custom)' },
];

const PURPOSES = [
  'Study workspace',
  'Home office',
  'Professional office',
  'Creative studio',
  'Gaming workspace',
  'Shared workspace',
  'Other / custom',
];

const EXISTING_GEAR = [
  { key: 'desk', label: 'Desk' },
  { key: 'chair', label: 'Chair' },
  { key: 'laptop', label: 'Laptop' },
  { key: 'monitor', label: 'External monitor' },
  { key: 'keyboard', label: 'Keyboard' },
  { key: 'mouse', label: 'Mouse' },
  { key: 'headphones', label: 'Headphones' },
  { key: 'speakers', label: 'Speakers' },
  { key: 'microphone', label: 'Microphone' },
  { key: 'lamp', label: 'Desk lamp' },
  { key: 'laptop-stand', label: 'Laptop stand' },
];

const BUDGET_OPTIONS: Array<{ key: BudgetTier; label: string; hint: string }> = [
  { key: 'under_5k', label: 'Under ₹5,000', hint: 'Small upgrades & accessories' },
  { key: '5k_10k', label: '₹5,000 – ₹10,000', hint: 'Focused essentials' },
  { key: '10k_25k', label: '₹10,000 – ₹25,000', hint: 'Starter desk + key gear' },
  { key: '25k_50k', label: '₹25,000 – ₹50,000', hint: 'Complete daily workstation' },
  { key: '50k_plus', label: '₹50,000+', hint: 'Full studio / multi-display' },
  { key: 'custom', label: 'Custom amount', hint: 'Set exact INR ceiling' },
];

const DEFAULT_DRAFT: WorkspaceProfile = {
  id: 'draft-profile',
  roles: [],
  customRoleText: '',
  purpose: 'Home office',
  customPurposeText: '',
  areaTier: 'medium',
  roomWidthCm: undefined,
  roomDepthCm: undefined,
  deskWidthCm: undefined,
  deskDepthCm: undefined,
  roomType: 'Bedroom',
  existingDesk: false,
  existingEquipment: [],
  customEquipment: [],
  replaceExisting: false,
  accessibilityNotes: '',
  budgetTier: '25k_50k',
  budgetMaxPaise: undefined,
  displayPref: 'single_monitor',
  deskSizePref: 'standard',
  handedness: 'right-handed',
  stylePref: 'minimal',
  lightingPref: 'natural',
  storagePref: 'moderate',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const STEPS = [
  { num: 1, label: 'Who are you?' },
  { num: 2, label: 'Purpose' },
  { num: 3, label: 'Space & gear' },
  { num: 4, label: 'Budget' },
  { num: 5, label: 'Preferences' },
];

export function DiscoverWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<WorkspaceProfile>(DEFAULT_DRAFT);
  const [customBudgetRupees, setCustomBudgetRupees] = useState('35000');
  const [customGearInput, setCustomGearInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<WorkspaceProfile>;
          setDraft((prev) => ({ ...prev, ...parsed }));
          if (parsed.budgetMaxPaise) {
            setCustomBudgetRupees(String(Math.round(parsed.budgetMaxPaise / 100)));
          }
        }
      } catch {
        // Ignore corrupt local draft
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [draft, hydrated]);

  function toggleRole(role: UserRoleKey) {
    setError(null);
    setDraft((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }));
  }

  function toggleGear(key: string) {
    setDraft((prev) => {
      const has = prev.existingEquipment.includes(key);
      const next = has
        ? prev.existingEquipment.filter((g) => g !== key)
        : [...prev.existingEquipment, key];
      return {
        ...prev,
        existingEquipment: next,
        existingDesk: key === 'desk' ? !has : prev.existingDesk,
      };
    });
  }

  function addCustomGear() {
    const clean = customGearInput.trim();
    if (!clean) return;
    setDraft((prev) => ({
      ...prev,
      customEquipment: prev.customEquipment.includes(clean)
        ? prev.customEquipment
        : [...prev.customEquipment, clean].slice(0, 20),
    }));
    setCustomGearInput('');
  }

  function validateStep(): boolean {
    if (step === 1 && draft.roles.length === 0) {
      setError('Please select at least one role (or choose Other) so we can prioritize essentials.');
      return false;
    }
    if (step === 1 && draft.roles.includes('other') && !draft.customRoleText?.trim()) {
      setError('Enter a short description for your custom role.');
      return false;
    }
    if (step === 2 && !draft.purpose) {
      setError('Choose a workspace purpose to continue.');
      return false;
    }
    if (step === 4 && draft.budgetTier === 'custom') {
      const n = Number(customBudgetRupees);
      if (!Number.isFinite(n) || n < 500) {
        setError('Enter a valid custom budget of at least ₹500.');
        return false;
      }
    }
    setError(null);
    return true;
  }

  function handleNext() {
    if (!validateStep()) return;
    if (step < 5) {
      setStep((s) => s + 1);
      return;
    }
    const finalProfile: WorkspaceProfile = {
      ...draft,
      id: draft.id === 'draft-profile' ? crypto.randomUUID() : draft.id,
      budgetMaxPaise:
        draft.budgetTier === 'custom'
          ? Math.round(Number(customBudgetRupees) * 100)
          : undefined,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(finalProfile));
    router.push('/workspace/recommendations');
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
          Stage 1 · Discover
        </p>
        <p className="text-xs text-[var(--ink-subtle)]">
          Step {step} of 5
        </p>
      </div>

      {/* Progress steps */}
      <ol aria-label="Discovery progress" className="mt-5 grid grid-cols-5 gap-2">
        {STEPS.map((s) => {
          const done = s.num < step;
          const active = s.num === step;
          return (
            <li key={s.num}>
              <button
                type="button"
                onClick={() => {
                  if (s.num <= step) setStep(s.num);
                }}
                disabled={s.num > step}
                className={cn(
                  'flex w-full flex-col gap-1.5 text-left',
                  s.num > step ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-full rounded-full transition',
                    done || active ? 'bg-[var(--accent)]' : 'bg-[var(--border)]',
                  )}
                />
                <span className="hidden text-[11px] font-medium text-[var(--ink-muted)] sm:inline">
                  {s.num}. {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">
                Who are you?
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Select one or more roles. This helps us rank essential items like displays,
                audio, or desk width before optional decor.
              </p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ROLE_OPTIONS.map((opt) => {
                const selected = draft.roles.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleRole(opt.key)}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition',
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--border-strong)]',
                    )}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
            {draft.roles.includes('other') && (
              <div>
                <label htmlFor="customRole" className="block text-xs font-medium text-[var(--ink)]">
                  Describe your role
                </label>
                <input
                  id="customRole"
                  type="text"
                  value={draft.customRoleText ?? ''}
                  onChange={(e) => setDraft({ ...draft, customRoleText: e.target.value })}
                  placeholder="e.g., Sound engineer, Writer, Researcher"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">
                What workspace do you need?
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Your primary purpose guides quietness, lighting, and storage suggestions.
              </p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {PURPOSES.map((purpose) => {
                const active = draft.purpose === purpose;
                return (
                  <button
                    key={purpose}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft({ ...draft, purpose })}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition',
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]',
                    )}
                  >
                    <span>{purpose}</span>
                    {active && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
            {draft.purpose === 'Other / custom' && (
              <div>
                <label htmlFor="customPurpose" className="block text-xs font-medium text-[var(--ink)]">
                  Custom workspace purpose
                </label>
                <input
                  id="customPurpose"
                  type="text"
                  value={draft.customPurposeText ?? ''}
                  onChange={(e) => setDraft({ ...draft, customPurposeText: e.target.value })}
                  placeholder="e.g., Hobby crafting + remote calls"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">
                Space &amp; existing equipment
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                We avoid oversized furniture for compact rooms and skip gear you already own.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
                Available floor area
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(
                  [
                    ['compact', 'Compact'],
                    ['medium', 'Medium'],
                    ['spacious', 'Spacious'],
                    ['custom', 'Custom / exact'],
                  ] as Array<[AreaTier, string]>
                ).map(([tier, label]) => (
                  <button
                    key={tier}
                    type="button"
                    aria-pressed={draft.areaTier === tier}
                    onClick={() => setDraft({ ...draft, areaTier: tier })}
                    className={cn(
                      'rounded-lg border px-3 py-2.5 text-xs font-medium',
                      draft.areaTier === tier
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="deskWidth" className="block text-xs font-medium text-[var(--ink)]">
                  Desk width (cm, optional)
                </label>
                <input
                  id="deskWidth"
                  type="number"
                  min={60}
                  max={300}
                  placeholder="Not sure (e.g. 140)"
                  value={draft.deskWidthCm ?? ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      deskWidthCm: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="roomType" className="block text-xs font-medium text-[var(--ink)]">
                  Room type
                </label>
                <select
                  id="roomType"
                  value={draft.roomType}
                  onChange={(e) => setDraft({ ...draft, roomType: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option>Bedroom</option>
                  <option>Shared room</option>
                  <option>Dedicated office</option>
                  <option>Studio</option>
                  <option>Living room corner</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
                Equipment you already own
              </p>
              <div className="flex flex-wrap gap-2">
                {EXISTING_GEAR.map((g) => {
                  const active = draft.existingEquipment.includes(g.key);
                  return (
                    <button
                      key={g.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleGear(g.key)}
                      className={cn(
                        'rounded-full border px-3.5 py-1.5 text-xs font-medium',
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]',
                      )}
                    >
                      {active ? '✓ ' : ''}
                      {g.label}
                    </button>
                  );
                })}
              </div>

              <label className="mt-2 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <input
                  type="checkbox"
                  checked={draft.replaceExisting}
                  onChange={(e) => setDraft({ ...draft, replaceExisting: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                Include replacements for items I already own
              </label>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customGearInput}
                  onChange={(e) => setCustomGearInput(e.target.value)}
                  placeholder="Add custom owned item (optional)"
                  className="flex-1 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomGear}
                  className="rounded-lg border border-[var(--border-strong)] px-3 py-2 text-xs font-medium"
                >
                  Add
                </button>
              </div>
              {draft.customEquipment.length > 0 && (
                <p className="text-xs text-[var(--ink-subtle)]">
                  Custom owned: {draft.customEquipment.join(', ')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="accessNotes" className="block text-xs font-medium text-[var(--ink)]">
                Optional setup / reach preferences (non-medical)
              </label>
              <textarea
                id="accessNotes"
                rows={2}
                value={draft.accessibilityNotes ?? ''}
                onChange={(e) => setDraft({ ...draft, accessibilityNotes: e.target.value })}
                placeholder="e.g., Prefer front-edge switches, extra legroom, or seated reach"
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">
                What is your target budget?
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Used to prioritize essentials and clearly explain any price trade-offs in INR.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {BUDGET_OPTIONS.map((b) => {
                const active = draft.budgetTier === b.key;
                return (
                  <button
                    key={b.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraft({ ...draft, budgetTier: b.key })}
                    className={cn(
                      'rounded-xl border p-4 text-left transition',
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg)]',
                    )}
                  >
                    <p className="text-sm font-semibold text-[var(--ink)]">{b.label}</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{b.hint}</p>
                  </button>
                );
              })}
            </div>
            {draft.budgetTier === 'custom' && (
              <div>
                <label htmlFor="customBudget" className="block text-xs font-medium text-[var(--ink)]">
                  Custom budget ceiling (INR)
                </label>
                <input
                  id="customBudget"
                  type="number"
                  min={500}
                  step={500}
                  value={customBudgetRupees}
                  onChange={(e) => setCustomBudgetRupees(e.target.value)}
                  className="mt-1 w-full max-w-xs rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[var(--ink)]">
                Work preferences
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Handedness only changes your initial Studio layout — you can move every item freely.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="displayPref" className="block text-xs font-medium text-[var(--ink)]">
                  Display setup
                </label>
                <select
                  id="displayPref"
                  value={draft.displayPref}
                  onChange={(e) =>
                    setDraft({ ...draft, displayPref: e.target.value as DisplayPref })
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option value="laptop_only">Laptop only</option>
                  <option value="single_monitor">Single external monitor</option>
                  <option value="dual_monitor">Dual monitors</option>
                  <option value="multi_display">Multi-display / ultrawide</option>
                  <option value="not_sure">Not sure</option>
                </select>
              </div>

              <div>
                <label htmlFor="deskSizePref" className="block text-xs font-medium text-[var(--ink)]">
                  Preferred desk size
                </label>
                <select
                  id="deskSizePref"
                  value={draft.deskSizePref}
                  onChange={(e) =>
                    setDraft({ ...draft, deskSizePref: e.target.value as DeskSizePref })
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option value="compact">Compact (100 cm)</option>
                  <option value="standard">Standard (140 cm)</option>
                  <option value="large">Large (160 cm+)</option>
                  <option value="not_sure">Not sure</option>
                </select>
              </div>

              <div>
                <label htmlFor="handedness" className="block text-xs font-medium text-[var(--ink)]">
                  Starting layout handedness
                </label>
                <select
                  id="handedness"
                  value={draft.handedness}
                  onChange={(e) =>
                    setDraft({ ...draft, handedness: e.target.value as Handedness })
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option value="right-handed">Right-handed preset</option>
                  <option value="left-handed">Left-handed preset</option>
                  <option value="neutral">No preference / neutral</option>
                </select>
              </div>

              <div>
                <label htmlFor="stylePref" className="block text-xs font-medium text-[var(--ink)]">
                  Room &amp; product style
                </label>
                <select
                  id="stylePref"
                  value={draft.stylePref}
                  onChange={(e) => setDraft({ ...draft, stylePref: e.target.value as StylePref })}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option value="minimal">Minimal</option>
                  <option value="modern">Modern</option>
                  <option value="warm-wood">Warm wood</option>
                  <option value="dark">Dark studio</option>
                  <option value="colorful">Colorful accents</option>
                  <option value="not_sure">Not sure</option>
                </select>
              </div>

              <div>
                <label htmlFor="lightingPref" className="block text-xs font-medium text-[var(--ink)]">
                  Lighting preference
                </label>
                <select
                  id="lightingPref"
                  value={draft.lightingPref}
                  onChange={(e) =>
                    setDraft({ ...draft, lightingPref: e.target.value as LightingPref })
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option value="natural">Natural daylight</option>
                  <option value="warm">Warm evening</option>
                  <option value="neutral">Neutral bright</option>
                  <option value="adjustable">Adjustable dimmable</option>
                  <option value="not_sure">Not sure</option>
                </select>
              </div>

              <div>
                <label htmlFor="storagePref" className="block text-xs font-medium text-[var(--ink)]">
                  Storage need
                </label>
                <select
                  id="storagePref"
                  value={draft.storagePref}
                  onChange={(e) =>
                    setDraft({ ...draft, storagePref: e.target.value as StoragePref })
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm"
                >
                  <option value="minimal">Minimal</option>
                  <option value="moderate">Moderate</option>
                  <option value="extensive">Extensive</option>
                  <option value="not_sure">Not sure</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-bg)] px-4 py-2.5 text-sm text-[var(--danger)]"
          >
            {error}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-5">
          <button
            type="button"
            onClick={() => (step === 1 ? router.push('/workspace') : setStep((s) => s - 1))}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-sm font-medium text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" />
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            {step === 5 ? 'See Recommendations' : 'Continue'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

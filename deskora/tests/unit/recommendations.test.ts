import { describe, expect, it } from 'vitest';
import { generateRecommendations } from '@/features/recommendations/engine';
import type { WorkspaceProfile } from '@/types/domain';

function baseProfile(overrides: Partial<WorkspaceProfile> = {}): WorkspaceProfile {
  return {
    id: 'test-profile',
    roles: ['developer'],
    purpose: 'Home office',
    areaTier: 'medium',
    roomType: 'Bedroom',
    existingDesk: false,
    existingEquipment: [],
    customEquipment: [],
    replaceExisting: false,
    budgetTier: '25k_50k',
    displayPref: 'single_monitor',
    deskSizePref: 'standard',
    handedness: 'right-handed',
    stylePref: 'minimal',
    lightingPref: 'adjustable',
    storagePref: 'moderate',
    createdAt: '2026-12-19T00:00:00.000Z',
    updatedAt: '2026-12-19T00:00:00.000Z',
    ...overrides,
  };
}

describe('deterministic recommendation engine', () => {
  it('returns identical results across repeated runs', () => {
    const profile = baseProfile({ roles: ['student'], areaTier: 'compact' });
    const a = generateRecommendations(profile);
    const b = generateRecommendations(profile);
    expect(a.items.map((i) => i.product.slug)).toEqual(b.items.map((i) => i.product.slug));
    expect(a.estimatedTotalPaise).toBe(b.estimatedTotalPaise);
  });

  it('excludes owned equipment unless replaceExisting is true', () => {
    const profile = baseProfile({
      existingDesk: true,
      existingEquipment: ['desk', 'chair', 'monitor'],
    });
    const rec = generateRecommendations(profile);
    const cats = rec.items.map((i) => i.product.categorySlug);
    expect(cats).not.toContain('desks-furniture');
    expect(cats).not.toContain('chairs');
    expect(cats).not.toContain('displays-accessories');
    expect(rec.skippedOwned.length).toBeGreaterThanOrEqual(3);

    const replaceRec = generateRecommendations({ ...profile, replaceExisting: true });
    expect(replaceRec.items.map((i) => i.product.categorySlug)).toContain('desks-furniture');
  });

  it('prefers compact desk for compact student rooms', () => {
    const rec = generateRecommendations(
      baseProfile({ roles: ['student'], areaTier: 'compact', deskSizePref: 'compact' }),
    );
    const desk = rec.items.find((i) => i.product.categorySlug === 'desks-furniture');
    expect(desk?.product.slug).toBe('kono-compact-desk');
  });

  it('never recommends out-of-stock products as primary picks', () => {
    const rec = generateRecommendations(baseProfile({ displayPref: 'dual_monitor' }));
    expect(rec.items.every((i) => i.product.stockStatus !== 'out_of_stock')).toBe(true);
  });

  it('explains left-handed preset behavior without locking customization', () => {
    const rec = generateRecommendations(baseProfile({ handedness: 'left-handed' }));
    expect(rec.summaryReasons.some((r) => r.toLowerCase().includes('left-handed'))).toBe(true);
  });

  it('respects tight ₹5,000 budget without dumping ₹30k+ of furniture', () => {
    const rec = generateRecommendations(
      baseProfile({ budgetTier: 'under_5k' }),
    );
    expect(rec.estimatedTotalPaise).toBeLessThanOrEqual(500_000);
    expect(rec.items.length).toBeGreaterThan(0);
  });

  it('prioritizes essential items before optional accessories', () => {
    const rec = generateRecommendations(baseProfile({ roles: ['developer'] }));
    const firstOptionalIdx = rec.items.findIndex((i) => !i.essential);
    if (firstOptionalIdx >= 0) {
      const hasEssentialAfterOptional = rec.items.slice(firstOptionalIdx).some((i) => i.essential);
      expect(hasEssentialAfterOptional).toBe(false);
    }
  });
});

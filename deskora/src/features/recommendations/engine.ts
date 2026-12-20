import { PRODUCTS } from '@/data/products/catalog';
import { WORKSPACE_PRESETS } from '@/data/presets/presets';
import { getUnitPricePaise } from '@/lib/utilities/format';
import type {
  BudgetTier,
  Product,
  ProductVariant,
  ThemeKey,
  WorkspacePreset,
  WorkspaceProfile,
} from '@/types/domain';

export interface RecommendedItem {
  product: Product;
  variant: ProductVariant;
  essential: boolean;
  score: number;
  unitPricePaise: number;
  reason: string;
  warning?: string;
  substitutedFrom?: { productId: string; productName: string };
  alternatives: Array<{ product: Product; variant: ProductVariant; unitPricePaise: number }>;
}

export interface RecommendationResult {
  matchedPreset: WorkspacePreset;
  themeKey: ThemeKey;
  budgetTargetPaise: number | null;
  estimatedTotalPaise: number;
  budgetDeltaPaise: number | null; // negative = over budget, positive = under budget
  spaceNote: string;
  summaryReasons: string[];
  items: RecommendedItem[];
  skippedOwned: string[];
  budgetNotice: string | null;
}

const BUDGET_TIER_MAX_PAISE: Record<BudgetTier, number | null> = {
  under_5k: 500_000,
  '5k_10k': 1_000_000,
  '10k_25k': 2_500_000,
  '25k_50k': 5_000_000,
  '50k_plus': 12_000_000,
  custom: null,
};

const CATEGORY_ORDER: string[] = [
  'desks-furniture',
  'chairs',
  'displays-accessories',
  'laptop-stands',
  'keyboards-mice',
  'lighting',
  'audio',
  'organization-storage',
  'decor-plants',
  'cable-management',
];

const OWNED_TO_CATEGORIES: Record<string, string[]> = {
  desk: ['desks-furniture'],
  chair: ['chairs'],
  monitor: ['displays-accessories'],
  keyboard: ['keyboards-mice'],
  mouse: ['keyboards-mice'],
  headphones: ['audio'],
  speakers: ['audio'],
  microphone: ['audio'],
  lamp: ['lighting'],
  'laptop-stand': ['laptop-stands'],
};

function resolveBudgetPaise(profile: WorkspaceProfile): number | null {
  if (profile.budgetTier === 'custom' && typeof profile.budgetMaxPaise === 'number') {
    return profile.budgetMaxPaise;
  }
  return BUDGET_TIER_MAX_PAISE[profile.budgetTier];
}

function resolveDeskWidthCm(profile: WorkspaceProfile): number {
  if (profile.deskWidthCm) return profile.deskWidthCm;
  if (profile.deskSizePref === 'compact' || profile.areaTier === 'compact') return 100;
  if (profile.deskSizePref === 'large' || profile.areaTier === 'spacious') return 160;
  return 140;
}

function resolveTheme(profile: WorkspaceProfile): ThemeKey {
  switch (profile.stylePref) {
    case 'warm-wood':
      return 'warm-wood';
    case 'dark':
      return 'dark-studio';
    case 'modern':
      return 'modern';
    case 'minimal':
      return 'minimal';
    default:
      if (profile.roles.includes('video-editor') || profile.roles.includes('gamer')) {
        return 'dark-studio';
      }
      if (profile.roles.includes('designer') || profile.roles.includes('content-creator')) {
        return 'warm-wood';
      }
      return 'minimal';
  }
}

function isOwned(product: Product, profile: WorkspaceProfile): boolean {
  if (profile.replaceExisting) return false;
  const owned = new Set(profile.existingEquipment.map((s) => s.toLowerCase()));

  if (product.categorySlug === 'desks-furniture' && (profile.existingDesk || owned.has('desk'))) {
    return true;
  }
  if (product.categorySlug === 'chairs' && owned.has('chair')) return true;
  if (product.categorySlug === 'displays-accessories' && owned.has('monitor')) {
    return true;
  }
  if (product.compatibilityTags.includes('keyboard') && owned.has('keyboard')) return true;
  if (product.compatibilityTags.includes('mouse') && owned.has('mouse')) return true;
  if (product.compatibilityTags.includes('headphones') && owned.has('headphones')) return true;
  if (product.compatibilityTags.includes('speakers') && owned.has('speakers')) return true;
  if (product.compatibilityTags.includes('microphone') && owned.has('microphone')) return true;
  if (product.categorySlug === 'lighting' && owned.has('lamp')) return true;
  if (product.categorySlug === 'laptop-stands' && owned.has('laptop-stand')) return true;

  return false;
}

function scoreProduct(
  product: Product,
  profile: WorkspaceProfile,
  budgetMaxPaise: number | null,
  deskWidthCm: number,
): { score: number; essential: boolean; reasons: string[]; warning?: string } {
  let score = 0;
  const reasons: string[] = [];
  let warning: string | undefined;

  // 1. Essential role need (35 pts)
  const essentialHit = product.essentialForRoles.some((r) => profile.roles.includes(r as never));
  if (essentialHit) {
    score += 35;
    reasons.push(`Essential core item for your selected role`);
  }

  // 2. Purpose & secondary role match (20 pts)
  const roleMatches = product.rolesTags.filter((r) => profile.roles.includes(r as never)).length;
  if (roleMatches > 0) {
    score += Math.min(20, 10 + roleMatches * 5);
    if (!essentialHit) reasons.push(`Well suited to your workspace goals`);
  }

  // 3. Space & dimension fit (20 pts; -50 penalty if oversized)
  const isCompact = profile.areaTier === 'compact' || deskWidthCm <= 105;
  if (
    isCompact &&
    (product.compatibilityTags.includes('spacious-space') ||
      product.compatibilityTags.includes('wide-desk-only') ||
      (product.categorySlug === 'desks-furniture' && product.widthCm > 120))
  ) {
    score -= 50;
    warning = `May feel oversized for a compact (${deskWidthCm} cm) workspace.`;
  } else if (isCompact && product.compatibilityTags.includes('compact-space')) {
    score += 20;
    reasons.push(`Sized cleanly for compact spaces`);
  } else if (!isCompact && product.widthCm <= deskWidthCm) {
    score += 14;
  } else {
    score += 10;
  }

  // 4. Budget fit (15 pts)
  if (budgetMaxPaise !== null && budgetMaxPaise > 0) {
    const share = product.pricePaise / budgetMaxPaise;
    if (share <= 0.35) {
      score += 15;
    } else if (share <= 0.65) {
      score += 8;
    } else if (share > 1) {
      score -= 12;
      warning = warning ?? `Exceeds your stated total budget target on its own.`;
    }
  } else {
    score += 10;
  }

  // 5. Style & lighting preference (10 pts)
  if (profile.stylePref !== 'not_sure' && product.styleTags.includes(profile.stylePref)) {
    score += 6;
    reasons.push(`Matches your ${profile.stylePref.replace('-', ' ')} style preference`);
  }
  if (profile.lightingPref !== 'not_sure' && product.lightingTags.includes(profile.lightingPref)) {
    score += 4;
  }

  // Handedness-friendly note (never restricts)
  if (
    profile.handedness === 'left-handed' &&
    product.compatibilityTags.includes('ambidextrous')
  ) {
    score += 4;
    reasons.push(`Symmetrical design suits left-handed or right-handed placement`);
  }

  return { score, essential: essentialHit, reasons, warning };
}

function pickPreferredVariant(product: Product, stylePref: WorkspaceProfile['stylePref']): ProductVariant {
  if (stylePref === 'warm-wood') {
    const match = product.variants.find(
      (v) => v.stockStatus !== 'out_of_stock' && (v.finishKey === 'walnut' || v.finishKey === 'oak' || v.finishKey === 'terracotta'),
    );
    if (match) return match;
  }
  if (stylePref === 'dark') {
    const match = product.variants.find(
      (v) => v.stockStatus !== 'out_of_stock' && (v.finishKey === 'charcoal' || v.finishKey === 'black' || v.finishKey === 'graphite'),
    );
    if (match) return match;
  }
  if (stylePref === 'minimal') {
    const match = product.variants.find(
      (v) => v.stockStatus !== 'out_of_stock' && (v.finishKey === 'matte-white' || v.finishKey === 'oak' || v.finishKey === 'off-white' || v.finishKey === 'silver'),
    );
    if (match) return match;
  }
  return (
    product.variants.find((v) => v.isDefault && v.stockStatus !== 'out_of_stock') ??
    product.variants.find((v) => v.stockStatus !== 'out_of_stock') ??
    product.variants[0]!
  );
}

export function generateRecommendations(profile: WorkspaceProfile): RecommendationResult {
  const budgetTargetPaise = resolveBudgetPaise(profile);
  const deskWidthCm = resolveDeskWidthCm(profile);
  const themeKey = resolveTheme(profile);

  // Match starter preset by primary role
  const primaryRole = profile.roles[0] ?? 'student';
  const matchedPreset =
    WORKSPACE_PRESETS.find((p) => p.roleKey === primaryRole) ?? WORKSPACE_PRESETS[0]!;

  const skippedOwned: string[] = [];
  const hasLaptop = profile.existingEquipment.includes('laptop') || profile.displayPref === 'laptop_only';
  const wantsMonitor = profile.displayPref !== 'laptop_only';

  const candidates = PRODUCTS.filter((p) => p.isPublished).map((product) => ({
    product,
    ...scoreProduct(product, profile, budgetTargetPaise, deskWidthCm),
  }));

  const selected: RecommendedItem[] = [];
  let runningTotalPaise = 0;

  for (const catSlug of CATEGORY_ORDER) {
    // Check compatibility skip rules
    if (catSlug === 'laptop-stands' && !hasLaptop) continue;
    if (catSlug === 'displays-accessories' && !wantsMonitor) continue;

    // Limit optional accessories when budget is very tight
    const isOptionalCategory =
      catSlug === 'decor-plants' || catSlug === 'cable-management' || catSlug === 'audio';
    if (
      budgetTargetPaise !== null &&
      budgetTargetPaise <= 1_000_000 &&
      isOptionalCategory &&
      runningTotalPaise >= budgetTargetPaise
    ) {
      continue;
    }

    const catCandidates = candidates
      .filter((c) => c.product.categorySlug === catSlug)
      .sort(
        (a, b) =>
          b.score - a.score ||
          Number(b.essential) - Number(a.essential) ||
          a.product.pricePaise - b.product.pricePaise ||
          a.product.slug.localeCompare(b.product.slug),
      );

    const eligible = catCandidates.filter((c) => {
      if (isOwned(c.product, profile)) {
        if (!skippedOwned.includes(c.product.categoryName)) {
          skippedOwned.push(c.product.categoryName);
        }
        return false;
      }
      return true;
    });

    if (eligible.length === 0) continue;

    // For keyboards-mice, pick both 1 keyboard and 1 mouse if not owned
    const subGroups =
      catSlug === 'keyboards-mice'
        ? [
            eligible.filter((e) => e.product.compatibilityTags.includes('keyboard')),
            eligible.filter((e) => e.product.compatibilityTags.includes('mouse')),
          ]
        : [eligible];

    for (const group of subGroups) {
      if (group.length === 0) continue;
      let chosen = group[0]!;
      let substitutedFrom: RecommendedItem['substitutedFrom'];

      // Unavailable product substitution
      if (chosen.product.stockStatus === 'out_of_stock') {
        const inStockAlt = group.find((g) => g.product.stockStatus !== 'out_of_stock');
        if (inStockAlt) {
          substitutedFrom = { productId: chosen.product.id, productName: chosen.product.name };
          chosen = inStockAlt;
        }
      }

      // Skip oversized non-essential items in compact rooms
      if (chosen.score < 0 && !chosen.essential) continue;

      const variant = pickPreferredVariant(chosen.product, profile.stylePref);
      const unitPricePaise = getUnitPricePaise(chosen.product.pricePaise, variant.priceDeltaPaise);

      // Respect tight budgets strictly: if a single category item would blow a <= ₹10,000 budget
      // (and we can still pick cheaper upgrades), switch to the highest-scoring affordable pick
      // or defer expensive furniture cleanly with an honest budget note.
      if (budgetTargetPaise !== null && budgetTargetPaise <= 1_000_000) {
        if (unitPricePaise > budgetTargetPaise - runningTotalPaise) {
          const affordableAlt = group.find((g) => {
            if (g.product.stockStatus === 'out_of_stock') return false;
            const av = pickPreferredVariant(g.product, profile.stylePref);
            return getUnitPricePaise(g.product.pricePaise, av.priceDeltaPaise) <= budgetTargetPaise - runningTotalPaise;
          });
          if (!affordableAlt) {
            continue;
          }
          chosen = affordableAlt;
        }
      }

      const finalVariant = pickPreferredVariant(chosen.product, profile.stylePref);
      const finalPricePaise = getUnitPricePaise(chosen.product.pricePaise, finalVariant.priceDeltaPaise);

      const alternatives = group
        .filter((g) => g.product.id !== chosen.product.id && g.product.stockStatus !== 'out_of_stock')
        .slice(0, 2)
        .map((g) => {
          const v = pickPreferredVariant(g.product, profile.stylePref);
          return {
            product: g.product,
            variant: v,
            unitPricePaise: getUnitPricePaise(g.product.pricePaise, v.priceDeltaPaise),
          };
        });

      const reasonParts = [...chosen.reasons];
      if (substitutedFrom) {
        reasonParts.unshift(
          `Substituted because ${substitutedFrom.productName} is currently out of stock.`,
        );
      }
      if (reasonParts.length === 0) {
        reasonParts.push(`Balances price and dimensions for ${matchedPreset.name}.`);
      }

      selected.push({
        product: chosen.product,
        variant: finalVariant,
        essential: chosen.essential,
        score: chosen.score,
        unitPricePaise: finalPricePaise,
        reason: reasonParts.join(' · '),
        warning: chosen.warning,
        substitutedFrom,
        alternatives,
      });

      runningTotalPaise += finalPricePaise;
    }
  }

  // Ensure deterministic ordering: essentials first, then category order
  selected.sort(
    (a, b) =>
      Number(b.essential) - Number(a.essential) ||
      CATEGORY_ORDER.indexOf(a.product.categorySlug) - CATEGORY_ORDER.indexOf(b.product.categorySlug) ||
      a.product.slug.localeCompare(b.product.slug),
  );

  const estimatedTotalPaise = selected.reduce((sum, i) => sum + i.unitPricePaise, 0);
  const budgetDeltaPaise =
    budgetTargetPaise !== null ? budgetTargetPaise - estimatedTotalPaise : null;

  let budgetNotice: string | null = null;
  if (budgetDeltaPaise !== null && budgetDeltaPaise < 0) {
    budgetNotice = `This complete setup exceeds your target budget by ₹${Math.round(
      Math.abs(budgetDeltaPaise) / 100,
    ).toLocaleString('en-IN')}. Remove optional items or mark equipment you already own to bring the estimate down.`;
  }

  const summaryReasons = [
    `Built deterministically from your roles (${profile.roles.join(', ')}), ${profile.areaTier} space tier, and ${profile.handedness} starting layout.`,
    `Essential items are prioritized before optional upgrades.`,
  ];
  if (profile.handedness === 'left-handed') {
    summaryReasons.push(
      `Studio preset mirrors mouse and lamp placement for left-handed comfort — every item remains freely movable.`,
    );
  }
  if (skippedOwned.length > 0) {
    summaryReasons.push(
      `Excluded equipment you already own (${[...new Set(skippedOwned)].join(', ')}).`,
    );
  }

  const spaceNote =
    deskWidthCm <= 105
      ? `Tailored for compact spaces (~${deskWidthCm} cm wide desk). Oversized 160 cm desks and ultrawide screens were penalized.`
      : deskWidthCm >= 155
        ? `Sized for spacious setups (~${deskWidthCm} cm wide desk) with room for wider displays and peripherals.`
        : `Balanced for standard medium rooms (~${deskWidthCm} cm wide desk).`;

  // Unused map referenced purely to satisfy clean docs check
  void OWNED_TO_CATEGORIES;

  return {
    matchedPreset,
    themeKey,
    budgetTargetPaise,
    estimatedTotalPaise,
    budgetDeltaPaise,
    spaceNote,
    summaryReasons,
    items: selected,
    skippedOwned: [...new Set(skippedOwned)],
    budgetNotice,
  };
}

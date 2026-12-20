import { SerializedWorkspaceV1Schema } from '@/lib/validation/schemas';
import { getProductById, getProductBySlug } from '@/data/products/catalog';
import { WORKSPACE_PRESETS } from '@/data/presets/presets';
import type { SerializedWorkspaceV1, ThemeKey, Handedness } from '@/types/domain';

export const GUEST_WORKSPACES_KEY = 'deskora_guest_workspaces_v1';

/**
 * Migrates older or loosely shaped saved workspace JSON into SerializedWorkspaceV1.
 * Throws only if input is irrecoverably invalid.
 */
export function migrateWorkspace(raw: unknown): SerializedWorkspaceV1 {
  const direct = SerializedWorkspaceV1Schema.safeParse(raw);
  if (direct.success) return direct.data;

  // Handle legacy v0 shape: { id, title, theme, items: [{ productSlug, variantFinish, x, y, z, rotY }] }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const now = new Date().toISOString();
    const version = Number(obj.schemaVersion ?? 0);
    if (version === 0 && Array.isArray(obj.items)) {
      const convertedItems = obj.items
        .map((entry, idx) => {
          if (!entry || typeof entry !== 'object') return null;
          const e = entry as Record<string, unknown>;
          const product =
            (typeof e.productId === 'string' ? getProductById(e.productId) : undefined) ??
            (typeof e.productSlug === 'string' ? getProductBySlug(e.productSlug) : undefined);
          if (!product) return null;
          const variant =
            (typeof e.variantId === 'string'
              ? product.variants.find((v) => v.id === e.variantId)
              : undefined) ??
            (typeof e.variantFinish === 'string'
              ? product.variants.find((v) => v.finishKey === e.variantFinish)
              : undefined) ??
            product.variants.find((v) => v.isDefault) ??
            product.variants[0]!;
          return {
            instanceKey:
              typeof e.instanceKey === 'string' ? e.instanceKey : `${product.slug}-${idx + 1}`,
            productId: product.id,
            variantId: variant.id,
            position: [
              Number(e.x ?? product.asset.defaultPos[0]),
              Number(e.y ?? product.asset.defaultPos[1]),
              Number(e.z ?? product.asset.defaultPos[2]),
            ] as [number, number, number],
            rotation: [0, Number(e.rotY ?? product.asset.defaultRot[1]), 0] as [
              number,
              number,
              number,
            ],
            scale: 1,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const themeRaw = String(obj.themeKey ?? obj.theme ?? 'minimal');
      const themeKey: ThemeKey =
        themeRaw === 'modern' || themeRaw === 'warm-wood' || themeRaw === 'dark-studio'
          ? themeRaw
          : 'minimal';

      const handRaw = String(obj.handedness ?? 'right-handed');
      const handedness: Handedness =
        handRaw === 'left-handed' || handRaw === 'neutral' ? handRaw : 'right-handed';

      const candidate: SerializedWorkspaceV1 = {
        schemaVersion: 1,
        workspaceId:
          typeof obj.workspaceId === 'string'
            ? obj.workspaceId
            : typeof obj.id === 'string'
              ? obj.id
              : crypto.randomUUID(),
        name:
          typeof obj.name === 'string'
            ? obj.name
            : typeof obj.title === 'string'
              ? obj.title
              : 'Migrated Workspace',
        themeKey,
        handedness,
        items: convertedItems,
        createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
        updatedAt: now,
      };
      return SerializedWorkspaceV1Schema.parse(candidate);
    }
  }

  throw new Error('Invalid or unsupported workspace configuration.');
}

export function buildWorkspaceFromPreset(presetSlug: string, customId?: string): SerializedWorkspaceV1 {
  const preset =
    WORKSPACE_PRESETS.find((p) => p.slug === presetSlug) ?? WORKSPACE_PRESETS[0]!;
  const now = new Date().toISOString();
  const items = preset.items
    .map((ref, idx) => {
      const product = getProductBySlug(ref.productSlug);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.finishKey === ref.finishKey) ??
        product.variants.find((v) => v.isDefault) ??
        product.variants[0]!;
      return {
        instanceKey: `${product.slug}-${idx + 1}`,
        productId: product.id,
        variantId: variant.id,
        position: ref.pos ?? product.asset.defaultPos,
        rotation: ref.rot ?? product.asset.defaultRot,
        scale: 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    schemaVersion: 1,
    workspaceId: customId ?? `ws-${Date.now()}`,
    name: preset.name,
    themeKey: preset.themeKey,
    handedness: preset.handednessDefault,
    items,
    thumbnailUrl: preset.thumbnailUrl,
    createdAt: now,
    updatedAt: now,
  };
}

export function listGuestWorkspaces(): SerializedWorkspaceV1[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_WORKSPACES_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as unknown[];
    if (!Array.isArray(arr)) return [];
    const valid: SerializedWorkspaceV1[] = [];
    for (const entry of arr) {
      try {
        valid.push(migrateWorkspace(entry));
      } catch {
        // Skip corrupt entry without breaking library
      }
    }
    return valid.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

export function saveGuestWorkspace(ws: SerializedWorkspaceV1): SerializedWorkspaceV1 {
  const existing = listGuestWorkspaces();
  const now = new Date().toISOString();
  const updated: SerializedWorkspaceV1 = { ...ws, updatedAt: now };
  const idx = existing.findIndex((w) => w.workspaceId === ws.workspaceId);
  if (idx >= 0) {
    existing[idx] = { ...updated, createdAt: existing[idx]!.createdAt };
  } else {
    existing.unshift({ ...updated, createdAt: ws.createdAt || now });
  }
  window.localStorage.setItem(GUEST_WORKSPACES_KEY, JSON.stringify(existing));
  return updated;
}

export function deleteGuestWorkspace(workspaceId: string): void {
  const next = listGuestWorkspaces().filter((w) => w.workspaceId !== workspaceId);
  window.localStorage.setItem(GUEST_WORKSPACES_KEY, JSON.stringify(next));
}

export function duplicateGuestWorkspace(workspaceId: string): SerializedWorkspaceV1 | null {
  const target = listGuestWorkspaces().find((w) => w.workspaceId === workspaceId);
  if (!target) return null;
  const now = new Date().toISOString();
  const copy: SerializedWorkspaceV1 = {
    ...structuredClone(target),
    workspaceId: `ws-${Date.now()}`,
    name: `${target.name} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };
  return saveGuestWorkspace(copy);
}

export function renameGuestWorkspace(
  workspaceId: string,
  newName: string,
): SerializedWorkspaceV1 | null {
  const target = listGuestWorkspaces().find((w) => w.workspaceId === workspaceId);
  if (!target) return null;
  return saveGuestWorkspace({ ...target, name: newName.trim().slice(0, 120) || target.name });
}

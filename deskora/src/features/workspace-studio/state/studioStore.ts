import { create } from 'zustand';
import { getProductById } from '@/data/products/catalog';
import type {
  Handedness,
  SerializedWorkspaceItem,
  SerializedWorkspaceV1,
  ThemeKey,
} from '@/types/domain';

const MAX_HISTORY = 50;

export interface StudioSnapshot {
  themeKey: ThemeKey;
  handedness: Handedness;
  items: SerializedWorkspaceItem[];
}

export interface StudioState {
  workspaceId: string;
  name: string;
  profileId: string | null;
  themeKey: ThemeKey;
  handedness: Handedness;
  items: SerializedWorkspaceItem[];
  selectedKey: string | null;
  transformMode: 'translate' | 'rotate';
  snapToGrid: boolean;
  cameraState?: { position: [number, number, number]; target: [number, number, number] };
  isDirty: boolean;
  createdAt: string;
  updatedAt: string;
  history: {
    past: StudioSnapshot[];
    future: StudioSnapshot[];
  };
  // Actions
  loadWorkspace: (ws: SerializedWorkspaceV1) => void;
  setName: (name: string) => void;
  setTheme: (theme: ThemeKey) => void;
  applyHandednessPreset: (hand: Handedness) => void;
  selectItem: (key: string | null) => void;
  setTransformMode: (mode: 'translate' | 'rotate') => void;
  toggleSnapToGrid: () => void;
  addProduct: (productId: string, variantId?: string) => void;
  duplicateSelected: () => void;
  removeItem: (instanceKey: string) => void;
  updateItemTransform: (
    instanceKey: string,
    position: [number, number, number],
    rotation: [number, number, number],
    recordHistory?: boolean,
  ) => void;
  changeItemVariant: (instanceKey: string, variantId: string) => void;
  undo: () => void;
  redo: () => void;
  resetTo: (ws: SerializedWorkspaceV1) => void;
  markSaved: () => void;
  toSerialized: () => SerializedWorkspaceV1;
}

function clampToRoom(
  pos: [number, number, number],
  zone: string,
  snap: boolean,
): [number, number, number] {
  const r = (v: number) => (snap ? Math.round(v / 0.05) * 0.05 : Math.round(v * 1000) / 1000);
  const x = Math.max(-1.65, Math.min(1.65, r(pos[0])));
  const z = Math.max(-1.38, Math.min(1.25, r(pos[2])));
  const y =
    zone === 'floor'
      ? 0
      : zone === 'wall'
        ? Math.max(0.85, Math.min(2.1, r(pos[1])))
        : zone === 'under-desk'
          ? 0.63
          : zone === 'monitor'
            ? Math.max(1.05, Math.min(1.5, r(pos[1])))
            : Math.max(0.75, Math.min(1.4, r(pos[1])));
  return [x, y, zone === 'wall' ? -1.36 : z];
}

function snapSnapshot(s: StudioState): StudioSnapshot {
  return {
    themeKey: s.themeKey,
    handedness: s.handedness,
    items: structuredClone(s.items),
  };
}

function pushPast(past: StudioSnapshot[], snap: StudioSnapshot): StudioSnapshot[] {
  const next = [...past, snap];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  workspaceId: 'starter',
  name: 'Untitled Workspace',
  profileId: null,
  themeKey: 'minimal',
  handedness: 'right-handed',
  items: [],
  selectedKey: null,
  transformMode: 'translate',
  snapToGrid: true,
  cameraState: undefined,
  isDirty: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  history: { past: [], future: [] },

  loadWorkspace: (ws) =>
    set({
      workspaceId: ws.workspaceId,
      name: ws.name,
      profileId: ws.profileId ?? null,
      themeKey: ws.themeKey,
      handedness: ws.handedness,
      items: structuredClone(ws.items),
      selectedKey: null,
      cameraState: ws.cameraState,
      isDirty: false,
      createdAt: ws.createdAt,
      updatedAt: ws.updatedAt,
      history: { past: [], future: [] },
    }),

  setName: (name) => set({ name, isDirty: true }),

  setTheme: (themeKey) =>
    set((s) => ({
      themeKey,
      isDirty: true,
      history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
    })),

  applyHandednessPreset: (hand) =>
    set((s) => {
      const nextItems = s.items.map((item) => {
        const product = getProductById(item.productId);
        if (!product) return item;
        const x = item.position[0];
        if (product.compatibilityTags.includes('mouse')) {
          const targetX = hand === 'left-handed' ? -0.32 : hand === 'neutral' ? 0.25 : 0.32;
          return { ...item, position: [targetX, item.position[1], item.position[2]] as [number, number, number] };
        }
        if (product.categorySlug === 'lighting' && product.asset.placementZone === 'desk') {
          const absX = Math.max(0.38, Math.abs(x));
          const targetX = hand === 'left-handed' ? absX : hand === 'neutral' ? -absX : -absX;
          return { ...item, position: [targetX, item.position[1], item.position[2]] as [number, number, number] };
        }
        if (product.categorySlug === 'laptop-stands') {
          const absX = Math.max(0.42, Math.abs(x));
          const targetX = hand === 'left-handed' ? absX : -absX;
          return { ...item, position: [targetX, item.position[1], item.position[2]] as [number, number, number] };
        }
        return item;
      });
      return {
        handedness: hand,
        items: nextItems,
        isDirty: true,
        history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
      };
    }),

  selectItem: (selectedKey) => set({ selectedKey }),
  setTransformMode: (transformMode) => set({ transformMode }),
  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),

  addProduct: (productId, variantId) =>
    set((s) => {
      const product = getProductById(productId);
      if (!product) return s;
      const variant =
        (variantId ? product.variants.find((v) => v.id === variantId) : undefined) ??
        product.variants.find((v) => v.isDefault) ??
        product.variants[0]!;
      const count = s.items.filter((i) => i.productId === productId).length;
      const offset = count * 0.08;
      const rawPos: [number, number, number] = [
        product.asset.defaultPos[0] + offset,
        product.asset.defaultPos[1],
        product.asset.defaultPos[2],
      ];
      const clamped = clampToRoom(rawPos, product.asset.placementZone, s.snapToGrid);
      const instanceKey = `${product.slug}-${Date.now().toString(36)}-${count + 1}`;
      return {
        items: [
          ...s.items,
          {
            instanceKey,
            productId: product.id,
            variantId: variant.id,
            position: clamped,
            rotation: [...product.asset.defaultRot] as [number, number, number],
            scale: 1,
          },
        ],
        selectedKey: instanceKey,
        isDirty: true,
        history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
      };
    }),

  duplicateSelected: () =>
    set((s) => {
      if (!s.selectedKey) return s;
      const source = s.items.find((i) => i.instanceKey === s.selectedKey);
      if (!source) return s;
      const product = getProductById(source.productId);
      const zone = product?.asset.placementZone ?? 'desk';
      const newKey = `${product?.slug ?? 'item'}-dup-${Date.now().toString(36)}`;
      const nextPos = clampToRoom(
        [source.position[0] + 0.14, source.position[1], source.position[2] + 0.06],
        zone,
        s.snapToGrid,
      );
      return {
        items: [
          ...s.items,
          {
            ...structuredClone(source),
            instanceKey: newKey,
            position: nextPos,
          },
        ],
        selectedKey: newKey,
        isDirty: true,
        history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
      };
    }),

  removeItem: (instanceKey) =>
    set((s) => ({
      items: s.items.filter((i) => i.instanceKey !== instanceKey),
      selectedKey: s.selectedKey === instanceKey ? null : s.selectedKey,
      isDirty: true,
      history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
    })),

  updateItemTransform: (instanceKey, position, rotation, recordHistory = true) =>
    set((s) => {
      const target = s.items.find((i) => i.instanceKey === instanceKey);
      if (!target) return s;
      const product = getProductById(target.productId);
      const clamped = clampToRoom(position, product?.asset.placementZone ?? 'desk', s.snapToGrid);
      const nextItems = s.items.map((item) =>
        item.instanceKey === instanceKey
          ? {
              ...item,
              position: clamped,
              rotation: [rotation[0], rotation[1], rotation[2]] as [number, number, number],
            }
          : item,
      );
      return {
        items: nextItems,
        isDirty: true,
        history: recordHistory
          ? { past: pushPast(s.history.past, snapSnapshot(s)), future: [] }
          : s.history,
      };
    }),

  changeItemVariant: (instanceKey, variantId) =>
    set((s) => {
      const target = s.items.find((i) => i.instanceKey === instanceKey);
      if (!target) return s;
      const product = getProductById(target.productId);
      if (!product || !product.variants.some((v) => v.id === variantId)) return s;
      return {
        items: s.items.map((i) => (i.instanceKey === instanceKey ? { ...i, variantId } : i)),
        isDirty: true,
        history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
      };
    }),

  undo: () =>
    set((s) => {
      if (s.history.past.length === 0) return s;
      const previous = s.history.past[s.history.past.length - 1]!;
      return {
        themeKey: previous.themeKey,
        handedness: previous.handedness,
        items: previous.items,
        isDirty: true,
        history: {
          past: s.history.past.slice(0, -1),
          future: [snapSnapshot(s), ...s.history.future].slice(0, MAX_HISTORY),
        },
      };
    }),

  redo: () =>
    set((s) => {
      if (s.history.future.length === 0) return s;
      const next = s.history.future[0]!;
      return {
        themeKey: next.themeKey,
        handedness: next.handedness,
        items: next.items,
        isDirty: true,
        history: {
          past: pushPast(s.history.past, snapSnapshot(s)),
          future: s.history.future.slice(1),
        },
      };
    }),

  resetTo: (ws) =>
    set((s) => ({
      themeKey: ws.themeKey,
      handedness: ws.handedness,
      items: structuredClone(ws.items),
      selectedKey: null,
      isDirty: true,
      history: { past: pushPast(s.history.past, snapSnapshot(s)), future: [] },
    })),

  markSaved: () => set({ isDirty: false, updatedAt: new Date().toISOString() }),

  toSerialized: () => {
    const s = get();
    return {
      schemaVersion: 1,
      workspaceId: s.workspaceId,
      name: s.name,
      profileId: s.profileId,
      themeKey: s.themeKey,
      handedness: s.handedness,
      cameraState: s.cameraState,
      items: s.items,
      createdAt: s.createdAt,
      updatedAt: new Date().toISOString(),
    };
  },
}));

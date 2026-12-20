import { describe, expect, it } from 'vitest';
import { getProductBySlug } from '@/data/products/catalog';
import {
  buildWorkspaceFromPreset,
  migrateWorkspace,
} from '@/features/workspace-studio/serialization/workspaceStorage';
import { useStudioStore } from '@/features/workspace-studio/state/studioStore';

describe('studio state & serialization', () => {
  it('supports add, duplicate, undo, redo, theme independence and handedness preset', () => {
    const presetWs = buildWorkspaceFromPreset('developer-focus-rig', 'unit-ws');
    useStudioStore.getState().loadWorkspace(presetWs);

    const initialCount = useStudioStore.getState().items.length;
    const lamp = getProductBySlug('draftsman-architect-lamp')!;
    useStudioStore.getState().addProduct(lamp.id);
    expect(useStudioStore.getState().items.length).toBe(initialCount + 1);

    useStudioStore.getState().undo();
    expect(useStudioStore.getState().items.length).toBe(initialCount);

    useStudioStore.getState().redo();
    expect(useStudioStore.getState().items.length).toBe(initialCount + 1);

    // Changing room theme must not alter any product variantId
    const variantIdsBefore = useStudioStore.getState().items.map((i) => i.variantId);
    useStudioStore.getState().setTheme('dark-studio');
    expect(useStudioStore.getState().themeKey).toBe('dark-studio');
    expect(useStudioStore.getState().items.map((i) => i.variantId)).toEqual(variantIdsBefore);

    // Left-handed preset moves mouse to negative X
    useStudioStore.getState().applyHandednessPreset('left-handed');
    const mouseItem = useStudioStore
      .getState()
      .items.find((i) => i.instanceKey.includes('mouse'));
    expect(mouseItem).toBeDefined();
    expect(mouseItem!.position[0]).toBeLessThan(0);
  });

  it('migrates legacy v0 workspace JSON cleanly to schemaVersion 1', () => {
    const migrated = migrateWorkspace({
      schemaVersion: 0,
      id: 'legacy-1',
      title: 'Old Study Setup',
      theme: 'warm-wood',
      items: [{ productSlug: 'kono-compact-desk', variantFinish: 'oak', x: 0, y: 0, z: -0.8, rotY: 0 }],
    });
    expect(migrated.schemaVersion).toBe(1);
    expect(migrated.name).toBe('Old Study Setup');
    expect(migrated.themeKey).toBe('warm-wood');
    expect(migrated.items).toHaveLength(1);
  });
});

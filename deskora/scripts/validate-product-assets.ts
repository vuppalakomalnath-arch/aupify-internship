import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../src/data/products/catalog';
import { WORKSPACE_PRESETS } from '../src/data/presets/presets';
import { GUIDES } from '../src/data/guides/guides';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_MODEL_KEYS = new Set([
  'desk-standard',
  'desk-compact',
  'desk-standing',
  'desk-lshape',
  'chair-task',
  'chair-minimal',
  'monitor-24',
  'monitor-27',
  'monitor-34-ultra',
  'monitor-arm',
  'laptop-stand',
  'keyboard-tkl',
  'keyboard-full',
  'mouse-ergo',
  'mouse-compact',
  'headphones-studio',
  'speakers-pair',
  'mic-boom',
  'lamp-architect',
  'lamp-lightbar',
  'shelf-desktop',
  'pegboard',
  'bookcase-floor',
  'desk-mat',
  'plant-potted',
  'plant-trailing',
  'cable-tray',
]);

const errors: string[] = [];
const slugs = new Set<string>();
const skus = new Set<string>();
const ids = new Set<string>();

if (PRODUCTS.length < 24 || PRODUCTS.length > 36) {
  errors.push(`Expected 24–36 products, found ${PRODUCTS.length}`);
}

for (const c of PRODUCT_CATEGORIES) {
  if (!UUID_RE.test(c.id)) errors.push(`Invalid category UUID: ${c.id}`);
}

for (const p of PRODUCTS) {
  if (!UUID_RE.test(p.id)) errors.push(`Invalid product UUID: ${p.id}`);
  if (ids.has(p.id)) errors.push(`Duplicate product ID: ${p.id}`);
  ids.add(p.id);

  if (slugs.has(p.slug)) errors.push(`Duplicate product slug: ${p.slug}`);
  slugs.add(p.slug);

  if (skus.has(p.sku)) errors.push(`Duplicate product SKU: ${p.sku}`);
  skus.add(p.sku);

  if (p.pricePaise < 0 || !Number.isInteger(p.pricePaise)) {
    errors.push(`Invalid pricePaise on ${p.slug}: ${p.pricePaise}`);
  }

  const defaults = p.variants.filter((v) => v.isDefault);
  if (defaults.length !== 1) {
    errors.push(`Product ${p.slug} must have exactly 1 default variant (has ${defaults.length})`);
  }

  for (const v of p.variants) {
    if (!UUID_RE.test(v.id)) errors.push(`Invalid variant UUID: ${v.id}`);
    if (v.productId !== p.id) errors.push(`Variant ${v.sku} mismatched productId`);
    if (skus.has(v.sku)) errors.push(`Duplicate SKU: ${v.sku}`);
    skus.add(v.sku);
  }

  if (!VALID_MODEL_KEYS.has(p.asset.modelKey)) {
    errors.push(`Unknown 3D modelKey '${p.asset.modelKey}' on ${p.slug}`);
  }

  const thumbPath = path.join(ROOT, 'public', p.asset.thumbnailUrl.replace(/^\//, ''));
  if (!fs.existsSync(thumbPath)) {
    errors.push(`Missing thumbnail file: ${thumbPath}`);
  }
}

for (const preset of WORKSPACE_PRESETS) {
  for (const item of preset.items) {
    if (!slugs.has(item.productSlug)) {
      errors.push(`Preset ${preset.slug} references missing product ${item.productSlug}`);
    }
  }
  const pPath = path.join(ROOT, 'public', preset.thumbnailUrl.replace(/^\//, ''));
  if (!fs.existsSync(pPath)) {
    errors.push(`Missing preset thumbnail: ${pPath}`);
  }
}

for (const g of GUIDES) {
  for (const slug of g.relatedProductSlugs) {
    if (!slugs.has(slug)) {
      errors.push(`Guide ${g.slug} references missing product ${slug}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Asset validation FAILED:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `Asset validation PASSED: ${PRODUCTS.length} products, ${PRODUCT_CATEGORIES.length} categories, ${WORKSPACE_PRESETS.length} presets, ${GUIDES.length} guides.`,
);

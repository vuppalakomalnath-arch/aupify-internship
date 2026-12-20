import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../src/data/products/catalog';
import { WORKSPACE_PRESETS } from '../src/data/presets/presets';
import { GUIDES } from '../src/data/guides/guides';
import type { Product, ThemeKey } from '../src/types/domain';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function sqlStr(v: string | null | undefined): string {
  if (v === null || v === undefined) return 'NULL';
  return `'${v.replace(/'/g, "''")}'`;
}

function sqlArr(arr: string[]): string {
  if (arr.length === 0) return `'{}'::text[]`;
  return `ARRAY[${arr.map((s) => sqlStr(s)).join(', ')}]::text[]`;
}

function sqlJson(val: unknown): string {
  return `${sqlStr(JSON.stringify(val))}::jsonb`;
}

function renderProductSvg(p: Product): string {
  const primaryHex = p.variants[0]?.colorHex ?? '#2F5241';
  const secondaryHex = p.variants[1]?.colorHex ?? '#C4BCB0';
  const bg = '#EFECE5';
  const frame = '#2D2C2A';

  let silhouette = '';
  switch (p.categorySlug) {
    case 'desks-furniture':
      silhouette = `
        <polygon points="90,155 240,120 390,155 240,195" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
        <polygon points="90,155 240,195 240,210 90,170" fill="${secondaryHex}" opacity="0.55" stroke="${frame}" stroke-width="1.5"/>
        <polygon points="240,195 390,155 390,170 240,210" fill="${frame}" opacity="0.22" stroke="${frame}" stroke-width="1.5"/>
        <line x1="115" y1="176" x2="105" y2="285" stroke="${frame}" stroke-width="8" stroke-linecap="round"/>
        <line x1="365" y1="176" x2="375" y2="285" stroke="${frame}" stroke-width="8" stroke-linecap="round"/>
        <line x1="240" y1="210" x2="240" y2="305" stroke="${frame}" stroke-width="7" stroke-linecap="round"/>
        <line x1="240" y1="130" x2="240" y2="140" stroke="transparent"/>
      `;
      break;
    case 'chairs':
      silhouette = `
        <rect x="180" y="75" width="120" height="115" rx="22" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
        <rect x="165" y="182" width="150" height="28" rx="12" fill="${primaryHex}" opacity="0.9" stroke="${frame}" stroke-width="2"/>
        <line x1="240" y1="210" x2="240" y2="275" stroke="${frame}" stroke-width="8"/>
        <line x1="175" y1="292" x2="305" y2="292" stroke="${frame}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="175" cy="298" r="8" fill="${frame}"/>
        <circle cx="305" cy="298" r="8" fill="${frame}"/>
        <circle cx="240" cy="300" r="8" fill="${frame}"/>
      `;
      break;
    case 'displays-accessories':
      silhouette = p.asset.modelKey === 'monitor-arm'
        ? `
          <rect x="120" y="250" width="46" height="24" rx="4" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          <line x1="143" y1="250" x2="143" y2="155" stroke="${primaryHex}" stroke-width="14" stroke-linecap="round"/>
          <line x1="143" y1="160" x2="275" y2="122" stroke="${primaryHex}" stroke-width="12" stroke-linecap="round"/>
          <rect x="260" y="95" width="84" height="62" rx="6" fill="${frame}" opacity="0.88"/>
          <circle cx="143" cy="160" r="10" fill="${secondaryHex}" stroke="${frame}" stroke-width="2"/>
        `
        : `
          <rect x="110" y="95" width="260" height="145" rx="8" fill="${frame}" stroke="${primaryHex}" stroke-width="5"/>
          <rect x="124" y="109" width="232" height="117" rx="3" fill="#DDE4DF"/>
          <line x1="148" y1="140" x2="248" y2="140" stroke="#2F5241" stroke-width="4" opacity="0.45"/>
          <line x1="148" y1="158" x2="290" y2="158" stroke="#2F5241" stroke-width="3" opacity="0.25"/>
          <rect x="226" y="240" width="28" height="42" fill="${primaryHex}"/>
          <rect x="178" y="278" width="124" height="12" rx="4" fill="${primaryHex}"/>
        `;
      break;
    case 'laptop-stands':
      silhouette = `
        <polygon points="145,140 325,175 315,190 135,155" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
        <line x1="185" y1="164" x2="170" y2="272" stroke="${primaryHex}" stroke-width="10" stroke-linecap="round"/>
        <rect x="155" y="268" width="175" height="12" rx="5" fill="${primaryHex}" stroke="${frame}" stroke-width="1.5"/>
      `;
      break;
    case 'keyboards-mice':
      silhouette = p.asset.modelKey.startsWith('mouse')
        ? `
          <rect x="190" y="92" width="100" height="170" rx="50" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          <line x1="240" y1="96" x2="240" y2="165" stroke="${frame}" stroke-width="2" opacity="0.5"/>
          <rect x="234" y="120" width="12" height="28" rx="6" fill="${secondaryHex}"/>
        `
        : `
          <rect x="85" y="138" width="310" height="110" rx="12" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          ${Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) =>
              `<rect x="${104 + c * 27}" y="${156 + r * 20}" width="21" height="14" rx="3" fill="#F7F5F0" opacity="0.86"/>`,
            ).join(''),
          ).join('')}
        `;
      break;
    case 'audio':
      silhouette = p.asset.modelKey === 'headphones-studio'
        ? `
          <path d="M160 205 C160 100 320 100 320 205" fill="none" stroke="${primaryHex}" stroke-width="18" stroke-linecap="round"/>
          <rect x="142" y="185" width="44" height="78" rx="20" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          <rect x="294" y="185" width="44" height="78" rx="20" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
        `
        : p.asset.modelKey === 'mic-boom'
          ? `
            <line x1="115" y1="275" x2="175" y2="150" stroke="${primaryHex}" stroke-width="10" stroke-linecap="round"/>
            <line x1="175" y1="150" x2="295" y2="132" stroke="${primaryHex}" stroke-width="9" stroke-linecap="round"/>
            <rect x="285" y="102" width="42" height="86" rx="21" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
            <rect x="92" y="272" width="52" height="18" rx="4" fill="${frame}"/>
          `
          : `
            <rect x="125" y="105" width="96" height="175" rx="10" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
            <rect x="259" y="105" width="96" height="175" rx="10" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
            <circle cx="173" cy="155" r="18" fill="${frame}"/><circle cx="173" cy="222" r="28" fill="${frame}"/>
            <circle cx="307" cy="155" r="18" fill="${frame}"/><circle cx="307" cy="222" r="28" fill="${frame}"/>
          `;
      break;
    case 'lighting':
      silhouette = p.asset.modelKey === 'lamp-lightbar'
        ? `
          <rect x="95" y="170" width="290" height="22" rx="10" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          <polygon points="110,192 370,192 415,282 65,282" fill="#F6DF9F" opacity="0.45"/>
          <rect x="218" y="148" width="44" height="26" rx="6" fill="${frame}"/>
        `
        : `
          <ellipse cx="215" cy="282" rx="58" ry="12" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          <line x1="215" y1="276" x2="170" y2="175" stroke="${primaryHex}" stroke-width="8" stroke-linecap="round"/>
          <line x1="170" y1="175" x2="265" y2="112" stroke="${primaryHex}" stroke-width="8" stroke-linecap="round"/>
          <polygon points="245,98 310,115 280,165 232,140" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
          <polygon points="236,144 278,166 325,260 198,248" fill="#F5DF9C" opacity="0.35"/>
        `;
      break;
    case 'organization-storage':
      silhouette = p.asset.modelKey === 'bookcase-floor'
        ? `
          <rect x="145" y="65" width="190" height="235" fill="none" stroke="${frame}" stroke-width="6"/>
          <line x1="145" y1="125" x2="335" y2="125" stroke="${primaryHex}" stroke-width="10"/>
          <line x1="145" y1="185" x2="335" y2="185" stroke="${primaryHex}" stroke-width="10"/>
          <line x1="145" y1="245" x2="335" y2="245" stroke="${primaryHex}" stroke-width="10"/>
          <rect x="165" y="88" width="16" height="33" fill="#2F5241" opacity="0.8"/>
          <rect x="186" y="96" width="14" height="25" fill="#B5744F" opacity="0.8"/>
        `
        : p.asset.modelKey === 'pegboard'
          ? `
            <rect x="115" y="90" width="250" height="190" rx="10" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
            ${Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 7 }, (_, c) =>
                `<circle cx="${145 + c * 31}" cy="${122 + r * 32}" r="4.5" fill="${frame}" opacity="0.3"/>`,
              ).join(''),
            ).join('')}
            <rect x="148" y="200" width="90" height="22" rx="4" fill="#F7F5F0" stroke="${frame}" stroke-width="1.5"/>
          `
          : `
            <rect x="95" y="160" width="290" height="82" rx="10" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
            <rect x="305" y="102" width="44" height="58" rx="8" fill="${secondaryHex}" stroke="${frame}" stroke-width="2"/>
            <line x1="322" y1="74" x2="322" y2="105" stroke="#2F5241" stroke-width="4" stroke-linecap="round"/>
            <line x1="336" y1="80" x2="336" y2="105" stroke="#8C6245" stroke-width="4" stroke-linecap="round"/>
          `;
      break;
    case 'decor-plants':
      silhouette = `
        <path d="M196 196 L284 196 L270 282 L210 282 Z" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
        <path d="M240 196 C210 150 185 112 206 90 C228 106 238 148 240 196 Z" fill="#3C634C"/>
        <path d="M240 196 C268 148 302 120 294 92 C266 104 250 146 240 196 Z" fill="#2F5241"/>
        <path d="M240 196 C238 135 245 92 248 68 C258 95 256 142 240 196 Z" fill="#4B755B"/>
      `;
      break;
    default:
      silhouette = `
        <rect x="115" y="162" width="250" height="44" rx="6" fill="${primaryHex}" stroke="${frame}" stroke-width="2"/>
        <path d="M165 206 C165 268 315 268 315 206" fill="none" stroke="${frame}" stroke-width="10" stroke-linecap="round"/>
        <rect x="202" y="146" width="76" height="22" rx="4" fill="${secondaryHex}" opacity="0.65"/>
      `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360" width="480" height="360" role="img" aria-label="${p.name}">
  <rect width="480" height="360" fill="${bg}"/>
  <circle cx="240" cy="182" r="126" fill="#E6E1D6" opacity="0.65"/>
  <ellipse cx="240" cy="304" rx="112" ry="14" fill="#1E1D1B" opacity="0.08"/>
  ${silhouette}
  <text x="24" y="334" font-family="system-ui, sans-serif" font-size="11" letter-spacing="1.4" fill="#5A564F">${p.sku} · SAMPLE</text>
  <circle cx="436" cy="330" r="7" fill="${primaryHex}" stroke="#1E1D1B" stroke-opacity="0.2"/>
  <circle cx="416" cy="330" r="7" fill="${secondaryHex}" stroke="#1E1D1B" stroke-opacity="0.2"/>
</svg>
`;
}

const THEME_PALETTES: Record<ThemeKey, { wall: string; floor: string; desk: string; accent: string }> = {
  minimal: { wall: '#EFECE5', floor: '#DDD4C5', desk: '#C8A77A', accent: '#2F5241' },
  modern: { wall: '#E4E3DF', floor: '#C9C6BE', desk: '#4B4A47', accent: '#2F5241' },
  'warm-wood': { wall: '#EFE4D2', floor: '#C9A97F', desk: '#6A4C36', accent: '#9A5B36' },
  'dark-studio': { wall: '#2B2C2A', floor: '#1E1D1B', desk: '#4F392A', accent: '#6B9079' },
};

function renderPresetSvg(slug: string, name: string, theme: ThemeKey, roleLabel: string): string {
  const pal = THEME_PALETTES[theme];
  const textInk = theme === 'dark-studio' ? '#EAE6DE' : '#1E1D1B';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img" aria-label="${name}">
  <rect width="800" height="330" fill="${pal.wall}"/>
  <rect y="330" width="800" height="170" fill="${pal.floor}"/>
  <line x1="0" y1="330" x2="800" y2="330" stroke="#1E1D1B" stroke-opacity="0.12" stroke-width="2"/>
  <!-- Window soft light -->
  <rect x="70" y="55" width="160" height="190" rx="4" fill="#FFFFFF" opacity="${theme === 'dark-studio' ? '0.09' : '0.45'}"/>
  <!-- Desk -->
  <rect x="190" y="295" width="420" height="18" rx="3" fill="${pal.desk}"/>
  <rect x="218" y="313" width="12" height="105" fill="#2A2927"/>
  <rect x="570" y="313" width="12" height="105" fill="#2A2927"/>
  <!-- Monitor -->
  <rect x="315" y="185" width="170" height="92" rx="6" fill="#222220"/>
  <rect x="323" y="193" width="154" height="76" rx="2" fill="${pal.accent}" opacity="0.72"/>
  <rect x="392" y="277" width="16" height="18" fill="#2A2927"/>
  <!-- Lamp -->
  <line x1="252" y1="295" x2="236" y2="235" stroke="#222220" stroke-width="5"/>
  <line x1="236" y1="235" x2="274" y2="210" stroke="#222220" stroke-width="5"/>
  <circle cx="276" cy="212" r="11" fill="${pal.accent}"/>
  <polygon points="266,220 286,220 302,295 244,295" fill="#F6DF9F" opacity="0.22"/>
  <!-- Plant -->
  <rect x="530" y="268" width="34" height="27" rx="4" fill="#B56A48"/>
  <ellipse cx="547" cy="256" rx="18" ry="20" fill="#2F5241"/>
  <!-- Chair -->
  <rect x="355" y="325" width="90" height="68" rx="16" fill="#3C3B38"/>
  <line x1="400" y1="393" x2="400" y2="438" stroke="#222220" stroke-width="8"/>
  <line x1="365" y1="442" x2="435" y2="442" stroke="#222220" stroke-width="6" stroke-linecap="round"/>
  <text x="36" y="468" font-family="system-ui, sans-serif" font-size="13" letter-spacing="1.6" fill="${theme === 'dark-studio' ? '#CFCAC0' : '#4E4A43'}">DESKORA · ${roleLabel.toUpperCase()} · ${theme.replace('-', ' ').toUpperCase()}</text>
  <text x="36" y="44" font-family="Georgia, serif" font-size="22" fill="${textInk}" opacity="0.9">${name}</text>
</svg>
`;
}

function renderBrandMark(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40" role="img" aria-label="DESKORA">
  <rect width="40" height="40" rx="8" fill="#2F5241"/>
  <rect x="8" y="13" width="24" height="4" rx="1.5" fill="#F7F5F0"/>
  <rect x="11" y="17" width="3.5" height="12" rx="1" fill="#F7F5F0"/>
  <rect x="25.5" y="17" width="3.5" height="12" rx="1" fill="#F7F5F0"/>
  <rect x="15" y="9" width="10" height="3" rx="1" fill="#C9D8CF"/>
</svg>
`;
}

function writeAssets(): void {
  const dirs = [
    path.join(ROOT, 'public/images/brand'),
    path.join(ROOT, 'public/images/products'),
    path.join(ROOT, 'public/images/inspiration'),
  ];
  for (const d of dirs) fs.mkdirSync(d, { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'public/images/brand/deskora-mark.svg'), renderBrandMark(), 'utf8');

  for (const p of PRODUCTS) {
    fs.writeFileSync(
      path.join(ROOT, 'public/images/products', `${p.slug}.svg`),
      renderProductSvg(p),
      'utf8',
    );
  }

  for (const preset of WORKSPACE_PRESETS) {
    fs.writeFileSync(
      path.join(ROOT, 'public/images/inspiration', `${preset.slug}.svg`),
      renderPresetSvg(preset.slug, preset.name, preset.themeKey, preset.roleKey),
      'utf8',
    );
  }

  // Hero editorial illustration
  fs.writeFileSync(
    path.join(ROOT, 'public/images/inspiration/hero-editorial.svg'),
    renderPresetSvg('hero-editorial', 'Design your space. Build your productivity.', 'warm-wood', 'editorial studio'),
    'utf8',
  );
}

function writeSeedSql(): void {
  const lines: string[] = [
    '-- DESKORA Deterministic Seed Data (generated by scripts/generate-demo-catalog.ts)',
    '-- All products are fictional sample data (is_sample_data = true). No real brands or reviews.',
    '',
  ];

  for (const c of PRODUCT_CATEGORIES) {
    lines.push(
      `INSERT INTO public.product_categories (id, slug, name, description, sort_order, image_url, seo_title, seo_description) VALUES (${sqlStr(c.id)}, ${sqlStr(c.slug)}, ${sqlStr(c.name)}, ${sqlStr(c.description)}, ${c.sortOrder}, ${sqlStr(c.imageUrl)}, ${sqlStr(c.seoTitle)}, ${sqlStr(c.seoDescription)}) ON CONFLICT (slug) DO NOTHING;`,
    );
  }

  lines.push('');

  for (const p of PRODUCTS) {
    lines.push(
      `INSERT INTO public.products (id, slug, sku, category_id, name, short_description, description, price_paise, stock_status, stock_qty, width_cm, depth_cm, height_cm, weight_kg, specs_json, compatibility_tags, roles_tags, style_tags, lighting_tags, essential_for_roles, is_published, is_sample_data, seo_title, seo_description) VALUES (${sqlStr(p.id)}, ${sqlStr(p.slug)}, ${sqlStr(p.sku)}, ${sqlStr(p.categoryId)}, ${sqlStr(p.name)}, ${sqlStr(p.shortDescription)}, ${sqlStr(p.description)}, ${p.pricePaise}, ${sqlStr(p.stockStatus)}, ${p.stockQty}, ${p.widthCm}, ${p.depthCm}, ${p.heightCm}, ${p.weightKg}, ${sqlJson(p.specs)}, ${sqlArr(p.compatibilityTags)}, ${sqlArr(p.rolesTags)}, ${sqlArr(p.styleTags)}, ${sqlArr(p.lightingTags)}, ${sqlArr(p.essentialForRoles)}, ${p.isPublished}, ${p.isSampleData}, ${sqlStr(p.seoTitle)}, ${sqlStr(p.seoDescription)}) ON CONFLICT (slug) DO NOTHING;`,
    );
    for (const v of p.variants) {
      lines.push(
        `INSERT INTO public.product_variants (id, product_id, sku, name, finish_key, color_hex, price_delta_paise, stock_status, stock_qty, is_default) VALUES (${sqlStr(v.id)}, ${sqlStr(p.id)}, ${sqlStr(v.sku)}, ${sqlStr(v.name)}, ${sqlStr(v.finishKey)}, ${sqlStr(v.colorHex)}, ${v.priceDeltaPaise}, ${sqlStr(v.stockStatus)}, ${v.stockQty}, ${v.isDefault}) ON CONFLICT (sku) DO NOTHING;`,
      );
    }
    const a = p.asset;
    lines.push(
      `INSERT INTO public.product_assets (id, product_id, asset_type, is_primary, model_key, model_url, thumbnail_url, gallery_urls, width_m, depth_m, height_m, default_pos, default_rot, placement_zone, supported_finishes, model_version) VALUES (${sqlStr(a.id)}, ${sqlStr(p.id)}, ${sqlStr(a.assetType)}, ${a.isPrimary}, ${sqlStr(a.modelKey)}, ${sqlStr(a.modelUrl)}, ${sqlStr(a.thumbnailUrl)}, ${sqlArr(a.galleryUrls)}, ${a.widthM}, ${a.depthM}, ${a.heightM}, ${sqlJson(a.defaultPos)}, ${sqlJson(a.defaultRot)}, ${sqlStr(a.placementZone)}, ${sqlArr(a.supportedFinishes)}, ${a.modelVersion}) ON CONFLICT (id) DO NOTHING;`,
    );
  }

  lines.push('');

  for (const preset of WORKSPACE_PRESETS) {
    lines.push(
      `INSERT INTO public.workspace_presets (id, slug, role_key, name, description, intended_use, space_tier, theme_key, handedness_default, items_json, estimated_min_paise, estimated_max_paise, thumbnail_url, is_published) VALUES (${sqlStr(preset.id)}, ${sqlStr(preset.slug)}, ${sqlStr(preset.roleKey)}, ${sqlStr(preset.name)}, ${sqlStr(preset.description)}, ${sqlStr(preset.intendedUse)}, ${sqlStr(preset.spaceTier)}, ${sqlStr(preset.themeKey)}, ${sqlStr(preset.handednessDefault)}, ${sqlJson(preset.items)}, ${preset.estimatedMinPaise}, ${preset.estimatedMaxPaise}, ${sqlStr(preset.thumbnailUrl)}, ${preset.isPublished}) ON CONFLICT (slug) DO NOTHING;`,
    );
  }

  lines.push('');

  for (const g of GUIDES) {
    lines.push(
      `INSERT INTO public.guides (id, slug, title, direct_answer, body_sections, author_name, editor_name, assumptions_limitations, related_product_slugs, is_published, seo_title, seo_description, published_at) VALUES (${sqlStr(g.id)}, ${sqlStr(g.slug)}, ${sqlStr(g.title)}, ${sqlStr(g.directAnswer)}, ${sqlJson(g.sections)}, ${sqlStr(g.authorName)}, ${sqlStr(g.editorName)}, ${sqlStr(g.assumptionsLimitations)}, ${sqlArr(g.relatedProductSlugs)}, ${g.isPublished}, ${sqlStr(g.seoTitle)}, ${sqlStr(g.seoDescription)}, ${sqlStr(g.publishedAt)}) ON CONFLICT (slug) DO NOTHING;`,
    );
  }

  fs.mkdirSync(path.join(ROOT, 'supabase'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'supabase/seed.sql'), lines.join('\n') + '\n', 'utf8');
}

writeAssets();
writeSeedSql();
console.log(
  `Generated supabase/seed.sql + ${PRODUCTS.length} product SVGs + ${WORKSPACE_PRESETS.length + 1} inspiration SVGs + brand mark.`,
);

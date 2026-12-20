import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CartItemInput,
  DeliveryAddress,
  OrderRecord,
  OrderStatus,
  Product,
  SerializedWorkspaceV1,
} from '@/types/domain';

export type UserRole = 'customer' | 'admin';

export interface LocalUserRecord {
  id: string;
  email: string;
  displayName: string;
  role?: UserRole;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface LocalCartRecord {
  key: string; // owner:<uuid> OR guest:<sha256>
  ownerId: string | null;
  guestTokenHash: string | null;
  expiresAt: string | null;
  items: CartItemInput[];
  updatedAt: string;
}

export interface LocalOrderRecord extends OrderRecord {
  guestOrderSecretHash: string | null;
  guestTokenExpiresAt: string | null;
}

export interface LocalWorkspaceRecord extends SerializedWorkspaceV1 {
  ownerId: string;
  shareTokenHash: string | null;
  shareExpiresAt: string | null;
}

export interface LocalDatabase {
  schemaVersion: 1;
  users: LocalUserRecord[];
  carts: LocalCartRecord[];
  orders: LocalOrderRecord[];
  workspaces: LocalWorkspaceRecord[];
  /** Live variant stock overrides keyed by `${productId}::${variantId}` */
  stockOverrides: Record<string, number>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'deskora-db.json');

const EMPTY_DB: LocalDatabase = {
  schemaVersion: 1,
  users: [],
  carts: [],
  orders: [],
  workspaces: [],
  stockOverrides: {},
};

export function stockKey(productId: string, variantId: string): string {
  return `${productId}::${variantId}`;
}

export function applyLiveStock(baseProducts: Product[], stockOverrides: Record<string, number>): Product[] {
  if (!stockOverrides || Object.keys(stockOverrides).length === 0) return baseProducts;
  return baseProducts.map((product) => {
    let touched = false;
    const variants = product.variants.map((v) => {
      const override = stockOverrides[stockKey(product.id, v.id)];
      if (typeof override !== 'number') return v;
      touched = true;
      const qty = Math.max(0, Math.floor(override));
      const status: Product['stockStatus'] =
        qty === 0 ? 'out_of_stock' : qty <= 5 ? 'low_stock' : v.stockStatus === 'out_of_stock' ? 'in_stock' : v.stockStatus;
      return { ...v, stockQty: qty, stockStatus: status };
    });
    if (!touched) return product;
    const totalQty = variants.reduce((s, v) => s + v.stockQty, 0);
    const prodStatus: Product['stockStatus'] =
      totalQty === 0
        ? 'out_of_stock'
        : totalQty <= 5
          ? 'low_stock'
          : product.stockStatus === 'out_of_stock'
            ? 'in_stock'
            : product.stockStatus;
    return { ...product, variants, stockQty: totalQty, stockStatus: prodStatus };
  });
}

export function getLiveProducts(baseProducts: Product[]): Product[] {
  const db = readLocalDb();
  return applyLiveStock(baseProducts, db.stockOverrides);
}

export function getLiveProductById(baseProducts: Product[], id: string): Product | undefined {
  return getLiveProducts(baseProducts).find((p) => p.id === id);
}

export function getLiveProductBySlug(baseProducts: Product[], slug: string): Product | undefined {
  return getLiveProducts(baseProducts).find((p) => p.slug === slug);
}

function ensureDb(): LocalDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(EMPTY_DB, null, 2), 'utf8');
    return structuredClone(EMPTY_DB);
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      schemaVersion: 1,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      carts: Array.isArray(parsed.carts) ? parsed.carts : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      workspaces: Array.isArray(parsed.workspaces) ? parsed.workspaces : [],
      stockOverrides:
        parsed.stockOverrides && typeof parsed.stockOverrides === 'object'
          ? parsed.stockOverrides
          : {},
    };
  } catch {
    return structuredClone(EMPTY_DB);
  }
}

export function readLocalDb(): LocalDatabase {
  return ensureDb();
}

export function writeLocalDb(next: LocalDatabase): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function mutateLocalDb<T>(fn: (db: LocalDatabase) => T): T {
  const db = readLocalDb();
  const result = fn(db);
  writeLocalDb(db);
  return result;
}

export function sha256Hex(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

export function generateOrderRef(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(
    d.getUTCDate(),
  ).padStart(2, '0')}`;
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DSK-${ymd}-${rand}`;
}

export function generateSecureToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString('base64url');
  return { raw, hash: sha256Hex(raw) };
}

export function sanitizeDelivery(d: DeliveryAddress): DeliveryAddress {
  return {
    name: d.name.trim(),
    email: d.email.trim().toLowerCase(),
    phone: d.phone.trim(),
    addressLine1: d.addressLine1.trim(),
    addressLine2: d.addressLine2?.trim() || undefined,
    city: d.city.trim(),
    state: d.state.trim(),
    postalCode: d.postalCode.trim(),
  };
}

export function canCancelOrder(status: OrderStatus): boolean {
  return status === 'placed';
}

export const ALLOWED_ADMIN_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function canAdminTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_ADMIN_TRANSITIONS[from].includes(to);
}

export function restoreOrderStock(
  db: LocalDatabase,
  baseProducts: Product[],
  items: Array<{ productId: string | null; variantId: string | null; quantity: number }>,
): void {
  for (const item of items) {
    if (!item.productId || !item.variantId) continue;
    const key = stockKey(item.productId, item.variantId);
    const prod = baseProducts.find((p) => p.id === item.productId);
    const variant = prod?.variants.find((v) => v.id === item.variantId);
    const current = db.stockOverrides[key] ?? variant?.stockQty ?? 0;
    db.stockOverrides[key] = current + item.quantity;
  }
}

/**
 * Multi-order guest receipt cookie parser (supports up to 20 recent orders AND legacy single receipt).
 */
export interface GuestReceiptEntry {
  orderId: string;
  rawSecret: string;
}

export const MAX_GUEST_RECEIPTS = 20;

export function parseGuestOrderReceipts(cookieVal: string | null | undefined): GuestReceiptEntry[] {
  if (!cookieVal) return [];
  return cookieVal
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const dot = part.indexOf('.');
      if (dot <= 0) return null;
      const orderId = part.slice(0, dot);
      const rawSecret = part.slice(dot + 1);
      if (!orderId || rawSecret.length < 16) return null;
      return { orderId, rawSecret };
    })
    .filter((x): x is GuestReceiptEntry => x !== null)
    .slice(0, MAX_GUEST_RECEIPTS);
}

export function appendGuestOrderReceipt(
  existingCookieVal: string | null | undefined,
  orderId: string,
  rawSecret: string,
): string {
  const prev = parseGuestOrderReceipts(existingCookieVal).filter((r) => r.orderId !== orderId);
  const next = [{ orderId, rawSecret }, ...prev].slice(0, MAX_GUEST_RECEIPTS);
  return next.map((r) => `${r.orderId}.${r.rawSecret}`).join(',');
}

export function isConfiguredAdminEmail(email: string): boolean {
  const configured = (process.env.DESKORA_ADMIN_EMAIL ?? 'admin@deskora.space')
    .trim()
    .toLowerCase();
  return email.trim().toLowerCase() === configured;
}

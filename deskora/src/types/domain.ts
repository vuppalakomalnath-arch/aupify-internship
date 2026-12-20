export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'preorder';
export type ThemeKey = 'minimal' | 'modern' | 'warm-wood' | 'dark-studio';
export type Handedness = 'right-handed' | 'left-handed' | 'neutral';
export type PlacementZone =
  | 'floor'
  | 'desk'
  | 'desk-edge'
  | 'wall'
  | 'monitor'
  | 'under-desk'
  | 'stand';
export type AssetType = 'image' | 'procedural' | 'glb';
export type AreaTier = 'compact' | 'medium' | 'spacious' | 'custom';
export type BudgetTier =
  | 'under_5k'
  | '5k_10k'
  | '10k_25k'
  | '25k_50k'
  | '50k_plus'
  | 'custom';
export type DisplayPref = 'laptop_only' | 'single_monitor' | 'dual_monitor' | 'multi_display' | 'not_sure';
export type DeskSizePref = 'compact' | 'standard' | 'large' | 'not_sure';
export type StylePref = 'minimal' | 'modern' | 'warm-wood' | 'dark' | 'colorful' | 'not_sure';
export type LightingPref = 'natural' | 'warm' | 'neutral' | 'adjustable' | 'not_sure';
export type StoragePref = 'minimal' | 'moderate' | 'extensive' | 'not_sure';
export type OrderStatus = 'placed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export type UserRoleKey =
  | 'student'
  | 'developer'
  | 'video-editor'
  | 'designer'
  | 'content-creator'
  | 'remote-employee'
  | 'entrepreneur'
  | 'gamer'
  | 'architect-engineer'
  | 'other';

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  imageUrl: string;
  seoTitle: string;
  seoDescription: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  finishKey: string;
  colorHex: string;
  priceDeltaPaise: number;
  stockStatus: StockStatus;
  stockQty: number;
  isDefault: boolean;
}

export interface ProductAsset {
  id: string;
  productId: string;
  assetType: AssetType;
  isPrimary: boolean;
  modelKey: string;
  modelUrl: string | null;
  thumbnailUrl: string;
  galleryUrls: string[];
  widthM: number;
  depthM: number;
  heightM: number;
  defaultPos: [number, number, number];
  defaultRot: [number, number, number];
  placementZone: PlacementZone;
  supportedFinishes: string[];
  modelVersion: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  name: string;
  shortDescription: string;
  description: string;
  pricePaise: number;
  stockStatus: StockStatus;
  stockQty: number;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  weightKg: number;
  specs: Record<string, string>;
  compatibilityTags: string[];
  rolesTags: string[];
  styleTags: string[];
  lightingTags: string[];
  essentialForRoles: string[];
  isPublished: boolean;
  isSampleData: boolean;
  seoTitle: string;
  seoDescription: string;
  variants: ProductVariant[];
  asset: ProductAsset;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceProfile {
  id: string;
  roles: UserRoleKey[];
  customRoleText?: string;
  purpose: string;
  customPurposeText?: string;
  areaTier: AreaTier;
  roomWidthCm?: number;
  roomDepthCm?: number;
  deskWidthCm?: number;
  deskDepthCm?: number;
  roomType: string;
  existingDesk: boolean;
  existingEquipment: string[];
  customEquipment: string[];
  replaceExisting: boolean;
  accessibilityNotes?: string;
  budgetTier: BudgetTier;
  budgetMaxPaise?: number;
  displayPref: DisplayPref;
  deskSizePref: DeskSizePref;
  handedness: Handedness;
  stylePref: StylePref;
  lightingPref: LightingPref;
  storagePref: StoragePref;
  createdAt: string;
  updatedAt: string;
}

export interface PresetItemRef {
  productSlug: string;
  finishKey?: string;
  essential: boolean;
  reason: string;
  pos?: [number, number, number];
  rot?: [number, number, number];
}

export interface WorkspacePreset {
  id: string;
  slug: string;
  roleKey: UserRoleKey;
  name: string;
  description: string;
  intendedUse: string;
  spaceTier: 'compact' | 'medium' | 'spacious';
  themeKey: ThemeKey;
  handednessDefault: Handedness;
  items: PresetItemRef[];
  estimatedMinPaise: number;
  estimatedMaxPaise: number;
  thumbnailUrl: string;
  isPublished: boolean;
}

export interface SerializedWorkspaceItem {
  instanceKey: string;
  productId: string;
  variantId: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  customLabel?: string;
}

export interface SerializedWorkspaceV1 {
  schemaVersion: 1;
  workspaceId: string;
  name: string;
  profileId?: string | null;
  themeKey: ThemeKey;
  handedness: Handedness;
  cameraState?: {
    position: [number, number, number];
    target: [number, number, number];
  };
  items: SerializedWorkspaceItem[];
  thumbnailUrl?: string;
  isPublicReadonly?: boolean;
  shareToken?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartLineView {
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  colorHex: string;
  sku: string;
  thumbnailUrl: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
  stockStatus: StockStatus;
  available: boolean;
}

export interface CartSummary {
  lines: CartLineView[];
  itemCount: number;
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  freeShippingThresholdPaise: number;
  hasUnavailableItems: boolean;
}

export interface DeliveryAddress {
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface OrderItemSnapshot {
  id: string;
  productId: string | null;
  variantId: string | null;
  productNameSnapshot: string;
  variantNameSnapshot: string | null;
  skuSnapshot: string;
  unitPricePaiseSnapshot: number;
  quantity: number;
  lineTotalPaise: number;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  ownerId: string | null;
  isUserDeleted: boolean;
  status: OrderStatus;
  isDemoOrder: boolean;
  paymentStatus: 'demo_not_collected';
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  currency: 'INR';
  delivery: DeliveryAddress;
  notes?: string;
  items: OrderItemSnapshot[];
  createdAt: string;
  updatedAt: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideArticle {
  id: string;
  slug: string;
  title: string;
  directAnswer: string;
  sections: GuideSection[];
  authorName: string;
  editorName: string;
  assumptionsLimitations: string;
  relatedProductSlugs: string[];
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
}

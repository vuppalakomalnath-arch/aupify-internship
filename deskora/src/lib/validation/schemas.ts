import { z } from 'zod';

export const UserRoleSchema = z.enum([
  'student',
  'developer',
  'video-editor',
  'designer',
  'content-creator',
  'remote-employee',
  'entrepreneur',
  'gamer',
  'architect-engineer',
  'other',
]);

export const ThemeKeySchema = z.enum(['minimal', 'modern', 'warm-wood', 'dark-studio']);
export const HandednessSchema = z.enum(['right-handed', 'left-handed', 'neutral']);

export const WorkspaceProfileSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  roles: z.array(UserRoleSchema).min(1, 'Select at least one role or choose Other.'),
  customRoleText: z.string().max(80).optional(),
  purpose: z.string().min(1, 'Choose a workspace purpose.').max(80),
  customPurposeText: z.string().max(80).optional(),
  areaTier: z.enum(['compact', 'medium', 'spacious', 'custom']),
  roomWidthCm: z.number().min(60).max(1200).optional(),
  roomDepthCm: z.number().min(60).max(1200).optional(),
  deskWidthCm: z.number().min(60).max(300).optional(),
  deskDepthCm: z.number().min(35).max(150).optional(),
  roomType: z.string().min(1).max(60),
  existingDesk: z.boolean(),
  existingEquipment: z.array(z.string().max(60)),
  customEquipment: z.array(z.string().max(60)).max(20),
  replaceExisting: z.boolean().default(false),
  accessibilityNotes: z.string().max(500).optional(),
  budgetTier: z.enum(['under_5k', '5k_10k', '10k_25k', '25k_50k', '50k_plus', 'custom']),
  budgetMaxPaise: z.number().int().min(0).max(100_000_000).optional(),
  displayPref: z.enum([
    'laptop_only',
    'single_monitor',
    'dual_monitor',
    'multi_display',
    'not_sure',
  ]),
  deskSizePref: z.enum(['compact', 'standard', 'large', 'not_sure']),
  handedness: HandednessSchema,
  stylePref: z.enum(['minimal', 'modern', 'warm-wood', 'dark', 'colorful', 'not_sure']),
  lightingPref: z.enum(['natural', 'warm', 'neutral', 'adjustable', 'not_sure']),
  storagePref: z.enum(['minimal', 'moderate', 'extensive', 'not_sure']),
});

export const CartItemInputSchema = z.object({
  productId: z.string().min(1).max(100),
  variantId: z.string().min(1).max(100),
  quantity: z.number().int().min(1).max(99),
});

export const CartBatchSchema = z.object({
  items: z.array(CartItemInputSchema).min(1).max(50),
});

export const DeliveryAddressSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, 'Enter a valid phone number.'),
  addressLine1: z.string().trim().min(5, 'Enter street address.').max(180),
  addressLine2: z.string().trim().max(180).optional(),
  city: z.string().trim().min(2, 'Enter city.').max(80),
  state: z.string().trim().min(2, 'Enter state.').max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z\-\s]{4,12}$/, 'Enter a valid PIN / postal code.'),
});

export const CheckoutRequestSchema = z.object({
  delivery: DeliveryAddressSchema,
  notes: z.string().trim().max(400).optional(),
  items: z.array(CartItemInputSchema).min(1).max(50).optional(),
});

export const Vector3Schema = z.tuple([
  z.number().finite().min(-20).max(20),
  z.number().finite().min(-20).max(20),
  z.number().finite().min(-20).max(20),
]);

export const SerializedWorkspaceItemSchema = z.object({
  instanceKey: z.string().trim().min(1).max(120),
  productId: z.string().min(1).max(100),
  variantId: z.string().min(1).max(100),
  position: Vector3Schema,
  rotation: Vector3Schema,
  scale: z.number().finite().min(0.25).max(3).optional(),
  customLabel: z.string().trim().max(120).optional(),
});

export const SerializedWorkspaceV1Schema = z.object({
  schemaVersion: z.literal(1),
  workspaceId: z.string().min(1).max(120),
  name: z.string().trim().min(1, 'Workspace name is required.').max(120),
  profileId: z.string().max(120).nullable().optional(),
  themeKey: ThemeKeySchema,
  handedness: HandednessSchema,
  cameraState: z
    .object({
      position: Vector3Schema,
      target: Vector3Schema,
    })
    .optional(),
  items: z.array(SerializedWorkspaceItemSchema).max(60),
  thumbnailUrl: z.string().max(300).optional(),
  isPublicReadonly: z.boolean().optional(),
  shareToken: z.string().max(128).nullable().optional(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const WorkspaceMergeSchema = z.object({
  guestWorkspaces: z.array(SerializedWorkspaceV1Schema).min(1).max(30),
});

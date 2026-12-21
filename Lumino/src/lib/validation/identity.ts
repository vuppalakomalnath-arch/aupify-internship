import { z } from 'zod';

export const ALLOWED_REDIRECT_PATHS = new Set<string>([
  '/',
  '/dashboard',
  '/settings/profile',
  '/settings/privacy',
]);

export function sanitizeRedirectPath(input: string | null | undefined, fallback = '/dashboard'): string {
  if (!input || typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  const pathOnly = trimmed.split('?')[0]?.split('#')[0] ?? '';
  return ALLOWED_REDIRECT_PATHS.has(pathOnly) ? pathOnly : fallback;
}

export const registerSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address.').max(254),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(128, 'Password is too long.'),
    displayName: z
      .string()
      .trim()
      .min(2, 'Display name must be at least 2 characters.')
      .max(80, 'Display name must be 80 characters or fewer.'),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9_-]{2,29}$/,
        'Username must be 3-30 chars using lowercase letters, numbers, - or _.',
      ),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email('Enter a valid email address.').max(254),
    password: z.string().min(1, 'Password is required.').max(128),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(2).max(80),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9][a-z0-9_-]{2,29}$/),
    bio: z.string().trim().max(400).optional().default(''),
    skills: z.array(z.string().trim().min(1).max(32)).max(12).optional().default([]),
    timezone: z.string().trim().min(1).max(64).optional().default('UTC'),
  })
  .strict();

export const updatePrivacySchema = z
  .object({
    showPublicProfile: z.boolean(),
    showPublicAchievements: z.boolean(),
    leaderboardOptIn: z.boolean(),
    dmPolicy: z.enum(['everyone', 'following', 'nobody']),
    inAppReplies: z.boolean().optional(),
    inAppFollows: z.boolean().optional(),
    inAppCourse: z.boolean().optional(),
    emailDigest: z.boolean().optional(),
    emailAnnouncements: z.boolean().optional(),
  })
  .strict();

export type Capability = 'learner' | 'instructor' | 'admin';

export interface PrivateProfileRecord {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  skills: string[];
  timezone: string;
  capabilities: Capability[];
  createdAt: string;
  updatedAt: string;
}

export interface PrivacySettingsRecord {
  showPublicProfile: boolean;
  showPublicAchievements: boolean;
  leaderboardOptIn: boolean;
  dmPolicy: 'everyone' | 'following' | 'nobody';
  inAppReplies: boolean;
  inAppFollows: boolean;
  inAppCourse: boolean;
  emailDigest: boolean;
  emailAnnouncements: boolean;
}

export interface PublicProfileView {
  username: string;
  displayName: string;
  bio: string;
  skills: string[];
  showAchievements: boolean;
}

export function hasCapability(capabilities: readonly Capability[], required: Capability): boolean {
  return capabilities.includes(required);
}

/**
 * Strict public projection: NEVER exposes email, auth ID, capabilities,
 * timezone, private notes, or enrollments.
 */
export function toPublicProfile(
  profile: PrivateProfileRecord,
  privacy: PrivacySettingsRecord,
): PublicProfileView | null {
  if (!privacy.showPublicProfile) {
    return null;
  }
  return {
    username: profile.username,
    displayName: profile.displayName,
    bio: profile.bio,
    skills: profile.skills,
    showAchievements: privacy.showPublicAchievements,
  };
}

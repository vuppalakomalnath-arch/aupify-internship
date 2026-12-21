import { describe, expect, it } from 'vitest';
import {
  hasCapability,
  registerSchema,
  sanitizeRedirectPath,
  toPublicProfile,
  updatePrivacySchema,
  updateProfileSchema,
  type PrivateProfileRecord,
  type PrivacySettingsRecord,
} from '@/lib/validation/identity';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '@/lib/auth/localStore';

const sampleProfile: PrivateProfileRecord = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'private@example.com',
  username: 'aarav_learns',
  displayName: 'Aarav Mehta',
  bio: 'Learning Python and HTML/CSS.',
  skills: ['Python', 'HTML'],
  timezone: 'Asia/Kolkata',
  capabilities: ['learner'],
  createdAt: '2026-12-20T00:00:00.000Z',
  updatedAt: '2026-12-20T00:00:00.000Z',
};

const hiddenPrivacy: PrivacySettingsRecord = {
  showPublicProfile: false,
  showPublicAchievements: false,
  leaderboardOptIn: false,
  dmPolicy: 'following',
  inAppReplies: true,
  inAppFollows: true,
  inAppCourse: true,
  emailDigest: false,
  emailAnnouncements: false,
};

describe('Redirect allowlist sanitization', () => {
  it('allows known internal paths', () => {
    expect(sanitizeRedirectPath('/dashboard')).toBe('/dashboard');
    expect(sanitizeRedirectPath('/settings/privacy?tab=1')).toBe('/settings/privacy');
  });

  it('rejects open redirects and unknown paths', () => {
    expect(sanitizeRedirectPath('https://evil.example')).toBe('/dashboard');
    expect(sanitizeRedirectPath('//evil.example/phish')).toBe('/dashboard');
    expect(sanitizeRedirectPath('/\\evil.example')).toBe('/dashboard');
    expect(sanitizeRedirectPath('/admin/secret')).toBe('/dashboard');
  });
});

describe('Strict Zod schemas reject privileged fields', () => {
  it('rejects role/capability injection during registration', () => {
    const res = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      displayName: 'Test User',
      username: 'test_user',
      capabilities: ['admin'],
    });
    expect(res.success).toBe(false);
  });

  it('rejects XP or email overwrite during profile update', () => {
    const res = updateProfileSchema.safeParse({
      displayName: 'Aarav',
      username: 'aarav_learns',
      xp: 999999,
    });
    expect(res.success).toBe(false);
  });

  it('validates allowed privacy fields strictly', () => {
    const ok = updatePrivacySchema.safeParse({
      showPublicProfile: true,
      showPublicAchievements: false,
      leaderboardOptIn: false,
      dmPolicy: 'nobody',
    });
    expect(ok.success).toBe(true);

    const bad = updatePrivacySchema.safeParse({
      showPublicProfile: true,
      showPublicAchievements: false,
      leaderboardOptIn: false,
      dmPolicy: 'nobody',
      owner_id: 'other-user',
    });
    expect(bad.success).toBe(false);
  });
});

describe('Public profile privacy isolation', () => {
  it('returns null when showPublicProfile is false (privacy by default)', () => {
    expect(toPublicProfile(sampleProfile, hiddenPrivacy)).toBeNull();
  });

  it('strips email, id, timezone, and capabilities when public', () => {
    const view = toPublicProfile(sampleProfile, { ...hiddenPrivacy, showPublicProfile: true });
    expect(view).toEqual({
      username: 'aarav_learns',
      displayName: 'Aarav Mehta',
      bio: 'Learning Python and HTML/CSS.',
      skills: ['Python', 'HTML'],
      showAchievements: false,
    });
    expect(view).not.toHaveProperty('email');
    expect(view).not.toHaveProperty('id');
    expect(view).not.toHaveProperty('timezone');
    expect(view).not.toHaveProperty('capabilities');
  });
});

describe('Capability & auth crypto helpers', () => {
  it('checks capabilities accurately', () => {
    expect(hasCapability(['learner'], 'learner')).toBe(true);
    expect(hasCapability(['learner'], 'admin')).toBe(false);
    expect(hasCapability(['learner', 'instructor'], 'instructor')).toBe(true);
  });

  it('hashes and verifies passwords safely', () => {
    const { hash, salt } = hashPassword('strong-pass-123');
    expect(verifyPassword('strong-pass-123', salt, hash)).toBe(true);
    expect(verifyPassword('wrong-password', salt, hash)).toBe(false);
  });

  it('verifies valid session tokens and rejects tampering', () => {
    const token = signSessionToken(sampleProfile.id);
    expect(verifySessionToken(token)).toBe(sampleProfile.id);
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
    expect(verifySessionToken('invalid.token')).toBeNull();
  });
});

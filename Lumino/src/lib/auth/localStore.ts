import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type {
  Capability,
  PrivacySettingsRecord,
  PrivateProfileRecord,
} from '@/lib/validation/identity';

interface StoredLocalUser extends PrivateProfileRecord {
  passwordHash: string;
  passwordSalt: string;
  privacy: PrivacySettingsRecord;
}

interface LocalDbFile {
  users: StoredLocalUser[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'lumio-local.json');
const SESSION_SECRET_PATH = path.join(DATA_DIR, '.session-secret');

export const LOCAL_SESSION_COOKIE = 'lumio_local_session';

const globalForLumio = globalThis as unknown as { __lumioSessionSecret?: string };

async function getSessionSecret(): Promise<string> {
  const fromEnv = process.env.LUMIO_LOCAL_SESSION_SECRET?.trim();
  if (fromEnv) return fromEnv;
  if (globalForLumio.__lumioSessionSecret) return globalForLumio.__lumioSessionSecret;
  try {
    const saved = (await readFile(SESSION_SECRET_PATH, 'utf8')).trim();
    if (saved.length >= 32) {
      globalForLumio.__lumioSessionSecret = saved;
      return saved;
    }
  } catch {
    // Generate and persist a local dev secret across route workers.
  }
  const generated = randomBytes(32).toString('hex');
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(SESSION_SECRET_PATH, generated, 'utf8');
  globalForLumio.__lumioSessionSecret = generated;
  return generated;
}

function getSyncFallbackSecret(): string {
  if (!globalForLumio.__lumioSessionSecret) {
    globalForLumio.__lumioSessionSecret = randomBytes(32).toString('hex');
  }
  return globalForLumio.__lumioSessionSecret;
}

export function isSecureRequest(req: Request): boolean {
  const proto = req.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0]?.trim() === 'https';
  return req.url.startsWith('https://');
}

export function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
  const derived = scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function signSessionToken(userId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString('base64url');
  const sig = createHmac('sha256', getSyncFallbackSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export async function signSessionTokenAsync(userId: string): Promise<string> {
  const secret = await getSessionSecret();
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = createHmac('sha256', getSyncFallbackSecret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

export async function verifySessionTokenAsync(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const secret = await getSessionSecret();
  const expectedSig = createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed.uid;
  } catch {
    return null;
  }
}

export function defaultPrivacySettings(): PrivacySettingsRecord {
  return {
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
}

async function readDb(): Promise<LocalDbFile> {
  try {
    const raw = await readFile(DB_PATH, 'utf8');
    return JSON.parse(raw) as LocalDbFile;
  } catch {
    return { users: [] };
  }
}

async function writeDb(db: LocalDbFile): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function stripSecrets(user: StoredLocalUser): PrivateProfileRecord {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    skills: user.skills,
    timezone: user.timezone,
    capabilities: user.capabilities,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function createLocalUser(input: {
  email: string;
  password: string;
  displayName: string;
  username: string;
}): Promise<{ ok: true; user: PrivateProfileRecord } | { ok: false; error: string }> {
  const db = await readDb();
  const emailLower = input.email.toLowerCase();
  if (db.users.some((u) => u.email === emailLower)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  if (db.users.some((u) => u.username === input.username)) {
    return { ok: false, error: 'That username is already taken.' };
  }

  const now = new Date().toISOString();
  const { hash, salt } = hashPassword(input.password);
  const newUser: StoredLocalUser = {
    id: crypto.randomUUID(),
    email: emailLower,
    username: input.username,
    displayName: input.displayName,
    bio: '',
    skills: [],
    timezone: 'UTC',
    capabilities: ['learner'] satisfies Capability[],
    createdAt: now,
    updatedAt: now,
    passwordHash: hash,
    passwordSalt: salt,
    privacy: defaultPrivacySettings(),
  };

  db.users.push(newUser);
  await writeDb(db);
  return { ok: true, user: stripSecrets(newUser) };
}

export async function authenticateLocalUser(
  email: string,
  password: string,
): Promise<PrivateProfileRecord | null> {
  const db = await readDb();
  const user = db.users.find((u) => u.email === email.toLowerCase());
  if (!user) return null;
  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) return null;
  return stripSecrets(user);
}

export async function getLocalUserById(userId: string): Promise<{
  profile: PrivateProfileRecord;
  privacy: PrivacySettingsRecord;
} | null> {
  const db = await readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  return { profile: stripSecrets(user), privacy: user.privacy };
}

export async function getLocalUserByUsername(username: string): Promise<{
  profile: PrivateProfileRecord;
  privacy: PrivacySettingsRecord;
} | null> {
  const db = await readDb();
  const user = db.users.find((u) => u.username === username.toLowerCase());
  if (!user) return null;
  return { profile: stripSecrets(user), privacy: user.privacy };
}

export async function updateLocalProfile(
  userId: string,
  patch: {
    displayName: string;
    username: string;
    bio: string;
    skills: string[];
    timezone: string;
  },
): Promise<{ ok: true; profile: PrivateProfileRecord } | { ok: false; error: string }> {
  const db = await readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { ok: false, error: 'Account not found.' };
  const current = db.users[idx];
  if (!current) return { ok: false, error: 'Account not found.' };

  if (db.users.some((u) => u.id !== userId && u.username === patch.username)) {
    return { ok: false, error: 'That username is already taken.' };
  }

  const updated: StoredLocalUser = {
    ...current,
    displayName: patch.displayName,
    username: patch.username,
    bio: patch.bio,
    skills: patch.skills,
    timezone: patch.timezone,
    updatedAt: new Date().toISOString(),
  };
  db.users[idx] = updated;
  await writeDb(db);
  return { ok: true, profile: stripSecrets(updated) };
}

export async function updateLocalPrivacy(
  userId: string,
  patch: Partial<PrivacySettingsRecord>,
): Promise<PrivacySettingsRecord | null> {
  const db = await readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const current = db.users[idx];
  if (!current) return null;

  const nextPrivacy: PrivacySettingsRecord = {
    ...current.privacy,
    ...patch,
  };
  db.users[idx] = { ...current, privacy: nextPrivacy, updatedAt: new Date().toISOString() };
  await writeDb(db);
  return nextPrivacy;
}

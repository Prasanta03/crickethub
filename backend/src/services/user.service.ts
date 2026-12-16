import { prisma } from '../config/prisma.js';
import type { UserPreferencesPayload } from '../types/index.js';

function mapUserRow(row: {
  id: string;
  phone: string;
  darkMode: boolean;
  language: string;
  followedTeamIdsJson: string;
  followedTournamentIdsJson: string;
  notificationsJson: string;
  recentSearchesJson: string;
  readNotificationIdsJson: string;
}): UserPreferencesPayload & { id: string } {
  return {
    id: row.id,
    signedInPhone: row.phone,
    darkMode: row.darkMode,
    language: row.language,
    followedTeamIds: JSON.parse(row.followedTeamIdsJson) as string[],
    followedTournamentIds: JSON.parse(row.followedTournamentIdsJson) as string[],
    notifications: JSON.parse(row.notificationsJson) as UserPreferencesPayload['notifications'],
    recentSearches: JSON.parse(row.recentSearchesJson) as string[],
    readNotificationIds: JSON.parse(row.readNotificationIdsJson) as string[],
  };
}

export async function signInUser(
  phone: string,
  initialPrefs?: Partial<UserPreferencesPayload>,
): Promise<UserPreferencesPayload & { id: string }> {
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) {
    return mapUserRow(existing);
  }
  const created = await prisma.user.create({
    data: {
      phone,
      darkMode: Boolean(initialPrefs?.darkMode ?? false),
      language: initialPrefs?.language ?? 'en',
      followedTeamIdsJson: JSON.stringify(initialPrefs?.followedTeamIds ?? ['rr', 'rs', 'ef']),
      followedTournamentIdsJson: JSON.stringify(initialPrefs?.followedTournamentIds ?? ['premier']),
      notificationsJson: JSON.stringify(
        initialPrefs?.notifications ?? {
          matchStart: true,
          tossUpdates: true,
          wicketsMilestones: true,
          finalResults: true,
        },
      ),
      recentSearchesJson: JSON.stringify(initialPrefs?.recentSearches ?? []),
      readNotificationIdsJson: JSON.stringify(initialPrefs?.readNotificationIds ?? []),
    },
  });
  return mapUserRow(created);
}

export async function getUserByPhone(phone: string): Promise<(UserPreferencesPayload & { id: string }) | null> {
  const row = await prisma.user.findUnique({ where: { phone } });
  return row ? mapUserRow(row) : null;
}

export async function updateUserPrefs(
  phone: string,
  prefs: Partial<UserPreferencesPayload>,
): Promise<UserPreferencesPayload & { id: string }> {
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (!existing) {
    return signInUser(phone, prefs);
  }
  const updated = await prisma.user.update({
    where: { phone },
    data: {
      ...(prefs.darkMode !== undefined ? { darkMode: prefs.darkMode } : {}),
      ...(prefs.language !== undefined ? { language: prefs.language } : {}),
      ...(prefs.followedTeamIds !== undefined
        ? { followedTeamIdsJson: JSON.stringify(prefs.followedTeamIds) }
        : {}),
      ...(prefs.followedTournamentIds !== undefined
        ? { followedTournamentIdsJson: JSON.stringify(prefs.followedTournamentIds) }
        : {}),
      ...(prefs.notifications !== undefined
        ? { notificationsJson: JSON.stringify(prefs.notifications) }
        : {}),
      ...(prefs.recentSearches !== undefined
        ? { recentSearchesJson: JSON.stringify(prefs.recentSearches) }
        : {}),
      ...(prefs.readNotificationIds !== undefined
        ? { readNotificationIdsJson: JSON.stringify(prefs.readNotificationIds) }
        : {}),
    },
  });
  return mapUserRow(updated);
}

const otpStore = new Map<string, { code: string; expiresAt: number }>();

export function sendUserOtp(phone: string): { expiresInSeconds: number; devOtp: string } {
  const code = String(Math.floor(1000 + Math.random() * 9000));
  const expiresInSeconds = 300;
  otpStore.set(phone.trim(), { code, expiresAt: Date.now() + expiresInSeconds * 1000 });
  console.log(`[CricArena OTP] ${phone.trim()} -> ${code}`);
  return { expiresInSeconds, devOtp: code };
}

export async function verifyUserOtp(
  phone: string,
  code: string,
  initialPrefs?: Partial<UserPreferencesPayload>,
): Promise<UserPreferencesPayload & { id: string }> {
  const key = phone.trim();
  const entry = otpStore.get(key);
  if (!entry || entry.expiresAt < Date.now() || entry.code !== code.trim()) {
    throw new Error('Invalid or expired OTP code');
  }
  otpStore.delete(key);
  return signInUser(key, initialPrefs);
}

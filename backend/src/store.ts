import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapAdminMatchToPublic } from './matchMapper.js';
import type { AdminPersistedState, MatchRecord, PublicMatch } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

interface DatabaseShape {
  adminState: AdminPersistedState | null;
  publicMatches: PublicMatch[];
  updatedAt: string;
}

let db: DatabaseShape = {
  adminState: null,
  publicMatches: [],
  updatedAt: new Date().toISOString(),
};

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDb(): void {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    saveDb();
    return;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;
    db = {
      adminState: parsed.adminState ?? null,
      publicMatches: Array.isArray(parsed.publicMatches) ? parsed.publicMatches : [],
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    saveDb();
  }
}

function saveDb(): void {
  ensureDataDir();
  db.updatedAt = new Date().toISOString();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function syncAdminMatchesToPublic(adminMatches: MatchRecord[]): void {
  const mapped = adminMatches.map(mapAdminMatchToPublic);
  const byId = new Map<string, PublicMatch>();

  for (const existing of db.publicMatches) {
    byId.set(existing.id, existing);
  }
  for (const m of mapped) {
    byId.set(m.id, m);
  }

  db.publicMatches = Array.from(byId.values());
}

export function getAdminState(): AdminPersistedState | null {
  return db.adminState;
}

export function setAdminState(next: AdminPersistedState): AdminPersistedState {
  db.adminState = next;
  if (Array.isArray(next.matches)) {
    syncAdminMatchesToPublic(next.matches);
  }
  saveDb();
  return db.adminState;
}

export function updateAdminMatch(matchId: string, match: MatchRecord): MatchRecord[] | null {
  if (!db.adminState) return null;
  const idx = db.adminState.matches.findIndex((m) => m.id === matchId);
  if (idx >= 0) {
    db.adminState.matches[idx] = match;
  } else {
    db.adminState.matches.unshift(match);
  }
  syncAdminMatchesToPublic(db.adminState.matches);
  saveDb();
  return db.adminState.matches;
}

export function getPublicMatches(): PublicMatch[] {
  return db.publicMatches;
}

export function seedPublicMatchesIfEmpty(matches: PublicMatch[]): PublicMatch[] {
  if (db.publicMatches.length === 0) {
    db.publicMatches = matches;
    if (db.adminState?.matches) {
      syncAdminMatchesToPublic(db.adminState.matches);
    }
    saveDb();
  } else {
    const byId = new Map<string, PublicMatch>();
    for (const m of matches) byId.set(m.id, m);
    for (const existing of db.publicMatches) byId.set(existing.id, existing);
    db.publicMatches = Array.from(byId.values());
    saveDb();
  }
  return db.publicMatches;
}

export function updatePublicMatches(matches: PublicMatch[]): PublicMatch[] {
  db.publicMatches = matches;
  saveDb();
  return db.publicMatches;
}

export function resetAllData(): void {
  db = {
    adminState: null,
    publicMatches: [],
    updatedAt: new Date().toISOString(),
  };
  saveDb();
}

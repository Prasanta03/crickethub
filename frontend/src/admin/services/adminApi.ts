export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

const TOKEN_KEY = 'cricarena_admin_token';

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string, rememberMe: boolean): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAdminToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

function authHeaders(extra?: HeadersInit): HeadersInit {
  const token = getAdminToken();
  return {
    ...(extra || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: (T & { error?: string }) | null = null;
  if (text) {
    try {
      data = JSON.parse(text) as T & { error?: string };
    } catch {
      throw new Error(`Unexpected server response (HTTP ${res.status}). Is the backend running?`);
    }
  }
  if (!res.ok) {
    throw new Error(data?.error || `Server unavailable or request failed (HTTP ${res.status})`);
  }
  if (!data) {
    throw new Error(`Empty response from server (HTTP ${res.status})`);
  }
  return data;
}

export const adminApi = {
  async login(email: string, password: string): Promise<{ token: string; user: AdminUserRow }> {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return parseJson(res);
  },

  async me(): Promise<AdminUserRow> {
    const res = await fetch('/api/admin/auth/me', {
      headers: authHeaders(),
    });
    const data = await parseJson<{ user: AdminUserRow }>(res);
    return data.user;
  },

  async fetchState<T>(): Promise<{ initialized: boolean; state: T | null }> {
    const res = await fetch('/api/admin/state', { headers: authHeaders() });
    return parseJson(res);
  },

  async saveState<T>(state: T): Promise<void> {
    const res = await fetch('/api/admin/state', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(state),
    });
    await parseJson(res);
  },

  async listUsers(): Promise<AdminUserRow[]> {
    const res = await fetch('/api/admin/users', { headers: authHeaders() });
    const data = await parseJson<{ users: AdminUserRow[] }>(res);
    return data.users;
  },

  async createUser(input: { name: string; email: string; role: string; password: string }): Promise<AdminUserRow> {
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(input),
    });
    const data = await parseJson<{ user: AdminUserRow }>(res);
    return data.user;
  },

  async updateUser(id: string, patch: { name?: string; role?: string; status?: string }): Promise<AdminUserRow> {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch),
    });
    const data = await parseJson<{ user: AdminUserRow }>(res);
    return data.user;
  },

  async deleteUser(id: string): Promise<void> {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseJson(res);
  },

  async resetWorkspace(): Promise<void> {
    const res = await fetch('/api/admin/reset', {
      method: 'POST',
      headers: authHeaders(),
    });
    await parseJson(res);
  },

  async patchMatch<T>(matchId: string, match: T): Promise<void> {
    const res = await fetch(`/api/admin/matches/${encodeURIComponent(matchId)}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(match),
    });
    await parseJson(res);
  },

  async recordBall(
    matchId: string,
    ball: {
      runs: number;
      isWicket?: boolean;
      isWide?: boolean;
      isNoBall?: boolean;
      isBye?: boolean;
      isLegBye?: boolean;
      dismissalText?: string;
      batterOutId?: string;
      newBatterId?: string;
      label?: string;
    },
  ): Promise<void> {
    const res = await fetch(`/api/admin/matches/${encodeURIComponent(matchId)}/ball`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(ball),
    });
    await parseJson(res);
  },

  async undoBall(matchId: string): Promise<void> {
    const res = await fetch(`/api/admin/matches/${encodeURIComponent(matchId)}/undo`, {
      method: 'POST',
      headers: authHeaders(),
    });
    await parseJson(res);
  },

  async upsertTournament<T>(id: string, tournament: T): Promise<void> {
    const res = await fetch(`/api/admin/tournaments/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(tournament),
    });
    await parseJson(res);
  },

  async deleteTournament(id: string): Promise<void> {
    const res = await fetch(`/api/admin/tournaments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseJson(res);
  },

  async upsertTeam<T>(id: string, team: T): Promise<void> {
    const res = await fetch(`/api/admin/teams/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(team),
    });
    await parseJson(res);
  },

  async upsertPlayer<T>(id: string, player: T): Promise<void> {
    const res = await fetch(`/api/admin/players/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(player),
    });
    await parseJson(res);
  },

  async deletePlayer(id: string): Promise<void> {
    const res = await fetch(`/api/admin/players/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseJson(res);
  },

  async patchGround(id: string, patch: { enabled?: boolean; availability?: string }): Promise<void> {
    const res = await fetch(`/api/admin/grounds/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch),
    });
    await parseJson(res);
  },

  async patchFixture(id: string, patch: Record<string, string>): Promise<void> {
    const res = await fetch(`/api/admin/fixtures/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch),
    });
    await parseJson(res);
  },
};

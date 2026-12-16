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
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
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
};

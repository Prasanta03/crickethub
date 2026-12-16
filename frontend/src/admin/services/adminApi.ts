export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const adminApi = {
  async fetchState<T>(): Promise<{ initialized: boolean; state: T | null }> {
    const res = await fetch('/api/admin/state');
    return parseJson(res);
  },

  async saveState<T>(state: T): Promise<void> {
    const res = await fetch('/api/admin/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    await parseJson(res);
  },

  async listUsers(): Promise<AdminUserRow[]> {
    const res = await fetch('/api/admin/users');
    const data = await parseJson<{ users: AdminUserRow[] }>(res);
    return data.users;
  },

  async createUser(input: { name: string; email: string; role: string; password: string }): Promise<AdminUserRow> {
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await parseJson<{ user: AdminUserRow }>(res);
    return data.user;
  },

  async updateUser(id: string, patch: { name?: string; role?: string; status?: string }): Promise<AdminUserRow> {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await parseJson<{ user: AdminUserRow }>(res);
    return data.user;
  },

  async deleteUser(id: string): Promise<void> {
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    await parseJson(res);
  },
};

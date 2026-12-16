import React, { useEffect, useState } from 'react';
import { Icon } from '../../components/Icon';
import { Shell } from '../../components/Shell';
import { adminApi, type AdminUserRow } from '../../services/adminApi';

const ROLES = ['League Director', 'Tournament Admin', 'Scorer'] as const;

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('Scorer');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminApi.listUsers();
      setUsers(list);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!name.trim() || !email.trim() || password.length < 4) {
      setError('Please enter a name, valid email, and password (at least 4 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await adminApi.createUser({
        name: name.trim(),
        email: email.trim(),
        role,
        password,
      });
      setUsers((prev) => [...prev, created]);
      setName('');
      setEmail('');
      setRole('Scorer');
      setPassword('');
      setNotice(`Added ${created.name} (${created.role}).`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateUser = async (id: string, patch: { role?: string; status?: string }) => {
    setError('');
    setNotice('');
    try {
      const updated = await adminApi.updateUser(id, patch);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteUser = async (id: string, userName: string) => {
    setError('');
    setNotice('');
    try {
      await adminApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setNotice(`Removed ${userName}.`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Shell activeNav="users">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Admin &amp; Scorer Users</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Create and manage organizer, tournament admin, and live scorer accounts.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-red-container border border-wicket-red text-on-red-container rounded p-3.5 font-body text-body-md">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="bg-primary-container border border-primary text-on-primary-container rounded p-3.5 font-body text-body-md">
          {notice}
        </div>
      )}

      {/* Add User Form */}
      <section className="bg-surface border border-outline-variant rounded p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Icon name="person_add" className="text-[20px] text-primary" />
          <h2 className="font-headline text-headline-md text-on-surface">Add New Admin / Scorer</h2>
        </div>

        <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label htmlFor="admin-user-name" className="font-body text-label-md text-on-surface">
              Full name
            </label>
            <input
              id="admin-user-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Nair"
              className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-user-email" className="font-body text-label-md text-on-surface">
              Email
            </label>
            <input
              id="admin-user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@cricarena.local"
              className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-user-role" className="font-body text-label-md text-on-surface">
              Role
            </label>
            <select
              id="admin-user-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-user-password" className="font-body text-label-md text-on-surface">
              Password
            </label>
            <input
              id="admin-user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 4 characters"
              className="px-3 py-2 rounded bg-surface-subtle border border-outline-variant text-body-md font-body text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-body text-label-lg transition-colors duration-state-change cursor-pointer disabled:opacity-60"
          >
            <Icon name="add" className="text-[18px]" />
            <span>{submitting ? 'Adding...' : 'Add User'}</span>
          </button>
        </form>
      </section>

      {/* Users Table */}
      <section className="bg-surface border border-outline-variant rounded shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">
            Registered Accounts ({users.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6 text-body-md text-on-surface-variant font-body">Loading admin users...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-body-md text-on-surface-variant font-body">No admin users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-outline-variant">
                  <th className="px-6 py-3 font-body text-label-md text-on-surface-variant">Name</th>
                  <th className="px-6 py-3 font-body text-label-md text-on-surface-variant">Email</th>
                  <th className="px-6 py-3 font-body text-label-md text-on-surface-variant">Role</th>
                  <th className="px-6 py-3 font-body text-label-md text-on-surface-variant">Status</th>
                  <th className="px-6 py-3 font-body text-label-md text-on-surface-variant text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-subtle/50">
                    <td className="px-6 py-3.5 font-body text-title-md text-on-surface whitespace-nowrap">
                      {u.name}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-mono-sm text-on-surface-variant whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="px-6 py-3.5">
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                        className="px-2.5 py-1 rounded bg-surface-subtle border border-outline-variant font-body text-label-md text-on-surface"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateUser(u.id, { status: u.status === 'Active' ? 'Disabled' : 'Active' })
                        }
                        className={`px-2.5 py-1 rounded-full font-body text-label-sm cursor-pointer ${
                          u.status === 'Active'
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-red-container text-on-red-container'
                        }`}
                      >
                        {u.status}
                      </button>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        disabled={users.length <= 1}
                        title={users.length <= 1 ? 'Keep at least one admin account' : `Delete ${u.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-wicket-red hover:bg-red-container font-body text-label-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Icon name="delete" className="text-[16px]" />
                        <span>Remove</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Shell>
  );
}

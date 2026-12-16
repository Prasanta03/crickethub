import { prisma } from '../config/prisma.js';
import type { AdminUserPublic } from '../types/index.js';
import { hashPassword } from '../utils/crypto.js';

function mapAdminUser(row: {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): AdminUserPublic {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listAdminUsers(): Promise<AdminUserPublic[]> {
  let rows = await prisma.adminUser.findMany({ orderBy: { createdAt: 'asc' } });
  if (rows.length === 0) {
    const seeded = await prisma.adminUser.create({
      data: {
        name: 'Arjun Mehta',
        email: 'arjun.mehta@cricarena.local',
        role: 'League Director',
        status: 'Active',
        passwordHash: hashPassword('admin123'),
      },
    });
    rows = [seeded];
  }
  return rows.map(mapAdminUser);
}

export async function createAdminUser(input: {
  name: string;
  email: string;
  role: string;
  password: string;
}): Promise<AdminUserPublic> {
  const created = await prisma.adminUser.create({
    data: {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      role: input.role,
      status: 'Active',
      passwordHash: hashPassword(input.password),
    },
  });
  return mapAdminUser(created);
}

export async function updateAdminUser(
  id: string,
  patch: { role?: string; status?: string; name?: string },
): Promise<AdminUserPublic> {
  const updated = await prisma.adminUser.update({
    where: { id },
    data: {
      ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
      ...(patch.role !== undefined ? { role: patch.role } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
    },
  });
  return mapAdminUser(updated);
}

export async function deleteAdminUser(id: string): Promise<void> {
  await prisma.adminUser.delete({ where: { id } });
}

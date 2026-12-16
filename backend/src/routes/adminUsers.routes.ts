import { Router } from 'express';
import {
  createAdminUser,
  deleteAdminUser,
  listAdminUsers,
  updateAdminUser,
} from '../services/adminUser.service.js';

export const adminUsersRouter = Router();

adminUsersRouter.get('/', async (_req, res) => {
  try {
    const users = await listAdminUsers();
    res.json({ ok: true, users });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminUsersRouter.post('/', async (req, res) => {
  try {
    const body = req.body as { name?: string; email?: string; role?: string; password?: string } | undefined;
    if (!body?.name?.trim() || !body?.email?.trim() || !body?.password || body.password.length < 4) {
      res.status(400).json({ error: 'Name, email, and password (min 4 chars) are required' });
      return;
    }
    const user = await createAdminUser({
      name: body.name,
      email: body.email,
      role: body.role || 'Scorer',
      password: body.password,
    });
    res.status(201).json({ ok: true, user });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg.includes('Unique constraint')) {
      res.status(409).json({ error: 'An admin user with this email already exists' });
      return;
    }
    res.status(500).json({ error: msg });
  }
});

adminUsersRouter.patch('/:id', async (req, res) => {
  try {
    const body = req.body as { name?: string; role?: string; status?: string } | undefined;
    const user = await updateAdminUser(req.params.id, body ?? {});
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminUsersRouter.delete('/:id', async (req, res) => {
  try {
    await deleteAdminUser(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

import { Router } from 'express';
import { type AuthenticatedRequest, requireAdminAuth } from '../middleware/auth.middleware.js';
import { authenticateAdminUser } from '../services/adminUser.service.js';

export const adminAuthRouter = Router();

adminAuthRouter.post('/login', async (req, res) => {
  try {
    const body = req.body as { email?: string; password?: string } | undefined;
    if (!body?.email?.trim() || !body?.password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const { token, user } = await authenticateAdminUser(body.email, body.password);
    res.json({ ok: true, token, user });
  } catch (err) {
    const message = (err as Error).message;
    const status = message.includes('disabled') ? 403 : 401;
    res.status(status).json({ error: message });
  }
});

adminAuthRouter.get('/me', requireAdminAuth, (req: AuthenticatedRequest, res) => {
  res.json({ ok: true, user: req.adminUser });
});

import { Router } from 'express';
import { getUserByPhone, signInUser, updateUserPrefs } from '../services/user.service.js';
import type { UserPreferencesPayload } from '../types/index.js';

export const userRouter = Router();

userRouter.post('/signin', async (req, res) => {
  try {
    const body = req.body as { phone?: string; prefs?: Partial<UserPreferencesPayload> } | undefined;
    const phone = body?.phone?.trim();
    if (!phone) {
      res.status(400).json({ error: 'Phone number is required' });
      return;
    }
    const user = await signInUser(phone, body?.prefs);
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

userRouter.get('/:phone', async (req, res) => {
  try {
    const phone = decodeURIComponent(req.params.phone);
    const user = await getUserByPhone(phone);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

userRouter.put('/:phone/prefs', async (req, res) => {
  try {
    const phone = decodeURIComponent(req.params.phone);
    const body = req.body as Partial<UserPreferencesPayload> | undefined;
    if (!body) {
      res.status(400).json({ error: 'Preferences payload is required' });
      return;
    }
    const user = await updateUserPrefs(phone, body);
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

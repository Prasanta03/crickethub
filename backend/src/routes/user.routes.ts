import { Router } from 'express';
import { getUserByPhone, sendUserOtp, signInUser, updateUserPrefs, verifyUserOtp } from '../services/user.service.js';
import type { UserPreferencesPayload } from '../types/index.js';

export const userRouter = Router();

userRouter.post('/otp/send', (req, res) => {
  const body = req.body as { phone?: string } | undefined;
  const phone = body?.phone?.trim();
  if (!phone) {
    res.status(400).json({ error: 'Phone number is required' });
    return;
  }
  const result = sendUserOtp(phone);
  res.json({ ok: true, ...result });
});

userRouter.post('/otp/verify', async (req, res) => {
  try {
    const body = req.body as { phone?: string; code?: string; prefs?: Partial<UserPreferencesPayload> } | undefined;
    const phone = body?.phone?.trim();
    const code = body?.code?.trim();
    if (!phone || !code) {
      res.status(400).json({ error: 'Phone and OTP code are required' });
      return;
    }
    const user = await verifyUserOtp(phone, code, body?.prefs);
    res.json({ ok: true, user });
  } catch (err) {
    res.status(401).json({ error: (err as Error).message });
  }
});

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

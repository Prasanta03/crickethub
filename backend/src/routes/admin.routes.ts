import { Router } from 'express';
import { requireAdminRoles } from '../middleware/auth.middleware.js';
import { getAdminState, resetAllData, setAdminState, updateAdminMatch } from '../services/adminState.service.js';
import { getPublicMatches } from '../services/publicMatch.service.js';
import type { AdminPersistedState, MatchRecord } from '../types/index.js';
import { broadcastSse } from '../utils/sse.js';

export const adminRouter = Router();

adminRouter.get('/state', async (_req, res) => {
  try {
    const state = await getAdminState();
    res.json({ initialized: state !== null, state });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminRouter.put('/state', async (req, res) => {
  try {
    const body = req.body as AdminPersistedState | undefined;
    if (!body || !Array.isArray(body.matches)) {
      res.status(400).json({ error: 'Invalid admin state payload' });
      return;
    }
    const saved = await setAdminState(body);
    const publicMatches = await getPublicMatches();
    broadcastSse('admin:update', saved);
    broadcastSse('public:matches', publicMatches);
    res.json({ ok: true, state: saved });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminRouter.patch('/matches/:id', async (req, res) => {
  try {
    const match = req.body as MatchRecord | undefined;
    if (!match || !match.id) {
      res.status(400).json({ error: 'Invalid match payload' });
      return;
    }
    const matches = await updateAdminMatch(req.params.id, match);
    if (!matches) {
      res.status(409).json({ error: 'Admin state not initialized yet' });
      return;
    }
    const [adminState, publicMatches] = await Promise.all([getAdminState(), getPublicMatches()]);
    broadcastSse('admin:update', adminState);
    broadcastSse('public:matches', publicMatches);
    res.json({ ok: true, matches });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminRouter.post('/reset', requireAdminRoles('League Director'), async (_req, res) => {
  try {
    await resetAllData();
    broadcastSse('admin:reset', { ok: true });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

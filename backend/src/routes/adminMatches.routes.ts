import { Router } from 'express';
import { getAdminState } from '../services/adminState.service.js';
import { getPublicMatches } from '../services/publicMatch.service.js';
import { type RecordBallInput, recordBallEvent, undoLastBallEvent } from '../services/scoring.service.js';
import { broadcastSse } from '../utils/sse.js';

export const adminMatchesRouter = Router();

adminMatchesRouter.post('/:id/ball', async (req, res) => {
  try {
    const body = req.body as RecordBallInput | undefined;
    if (!body || typeof body.runs !== 'number') {
      res.status(400).json({ error: 'runs (number) is required' });
      return;
    }
    const updated = await recordBallEvent(req.params.id, body);
    if (!updated) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }
    const [adminState, publicMatches] = await Promise.all([getAdminState(), getPublicMatches()]);
    broadcastSse('admin:update', adminState);
    broadcastSse('public:matches', publicMatches);
    res.json({ ok: true, match: updated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminMatchesRouter.post('/:id/undo', async (req, res) => {
  try {
    const updated = await undoLastBallEvent(req.params.id);
    if (!updated) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }
    const [adminState, publicMatches] = await Promise.all([getAdminState(), getPublicMatches()]);
    broadcastSse('admin:update', adminState);
    broadcastSse('public:matches', publicMatches);
    res.json({ ok: true, match: updated });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

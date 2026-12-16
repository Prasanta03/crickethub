import { Router } from 'express';
import {
  getPublicLeaderboards,
  getPublicMatches,
  getPublicTeams,
  getPublicTournaments,
  seedPublicMatchesIfEmpty,
  updatePublicMatches,
} from '../services/publicMatch.service.js';
import type { PublicMatch } from '../types/index.js';
import { broadcastSse } from '../utils/sse.js';

export const publicRouter = Router();

publicRouter.get('/matches', async (_req, res) => {
  try {
    const matches = await getPublicMatches();
    res.json({ initialized: matches.length > 0, matches });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.post('/matches/seed', async (req, res) => {
  try {
    const body = req.body as { matches?: PublicMatch[] } | undefined;
    if (!body || !Array.isArray(body.matches)) {
      res.status(400).json({ error: 'Invalid matches payload' });
      return;
    }
    const matches = await seedPublicMatchesIfEmpty(body.matches);
    broadcastSse('public:matches', matches);
    res.json({ ok: true, matches });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.put('/matches', async (req, res) => {
  try {
    const body = req.body as { matches?: PublicMatch[] } | undefined;
    if (!body || !Array.isArray(body.matches)) {
      res.status(400).json({ error: 'Invalid matches payload' });
      return;
    }
    const matches = await updatePublicMatches(body.matches);
    broadcastSse('public:matches', matches);
    res.json({ ok: true, matches });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/tournaments', async (_req, res) => {
  try {
    const tournaments = await getPublicTournaments();
    res.json({ ok: true, tournaments });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/teams', async (_req, res) => {
  try {
    const teams = await getPublicTeams();
    res.json({ ok: true, teams });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

publicRouter.get('/leaderboards', async (_req, res) => {
  try {
    const leaderboards = await getPublicLeaderboards();
    res.json({ ok: true, ...leaderboards });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

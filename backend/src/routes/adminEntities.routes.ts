import { Router } from 'express';
import {
  deletePlayerRecord,
  deleteTournamentRecord,
  patchFixtureRecord,
  patchGroundRecord,
  upsertPlayerRecord,
  upsertTeamRecord,
  upsertTournamentRecord,
} from '../services/entities.service.js';

export const adminEntitiesRouter = Router();

adminEntitiesRouter.put('/tournaments/:id', async (req, res) => {
  try {
    const body = req.body as Parameters<typeof upsertTournamentRecord>[0];
    const saved = await upsertTournamentRecord({ ...body, id: req.params.id });
    res.json({ ok: true, tournament: saved });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminEntitiesRouter.delete('/tournaments/:id', async (req, res) => {
  try {
    await deleteTournamentRecord(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminEntitiesRouter.put('/teams/:id', async (req, res) => {
  try {
    const body = req.body as Parameters<typeof upsertTeamRecord>[0];
    const saved = await upsertTeamRecord({ ...body, id: req.params.id });
    res.json({ ok: true, team: saved });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminEntitiesRouter.put('/players/:id', async (req, res) => {
  try {
    const body = req.body as Parameters<typeof upsertPlayerRecord>[0];
    const saved = await upsertPlayerRecord({ ...body, id: req.params.id });
    res.json({ ok: true, player: saved });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminEntitiesRouter.delete('/players/:id', async (req, res) => {
  try {
    await deletePlayerRecord(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminEntitiesRouter.patch('/grounds/:id', async (req, res) => {
  try {
    const body = req.body as { enabled?: boolean; availability?: string };
    const saved = await patchGroundRecord(req.params.id, body);
    res.json({ ok: true, ground: saved });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

adminEntitiesRouter.patch('/fixtures/:id', async (req, res) => {
  try {
    const body = req.body as Record<string, string>;
    const saved = await patchFixtureRecord(req.params.id, body);
    res.json({ ok: true, fixture: saved });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

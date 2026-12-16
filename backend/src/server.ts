import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import { addSseClient, broadcastSse, getSseClientCount } from './sse.js';
import {
  getAdminState,
  getPublicMatches,
  loadDb,
  resetAllData,
  seedPublicMatchesIfEmpty,
  setAdminState,
  updateAdminMatch,
  updatePublicMatches,
} from './store.js';
import type { AdminPersistedState, MatchRecord, PublicMatch } from './types.js';

loadDb();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(
  cors({
    origin: [CORS_ORIGIN, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  }),
);
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    sseClients: getSseClientCount(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const removeClient = addSseClient(res);
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch {
      clearInterval(heartbeat);
      removeClient();
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    removeClient();
  });
});

app.get('/api/admin/state', (_req, res) => {
  const state = getAdminState();
  res.json({
    initialized: state !== null,
    state,
  });
});

app.put('/api/admin/state', (req, res) => {
  const body = req.body as AdminPersistedState | undefined;
  if (!body || !Array.isArray(body.matches)) {
    res.status(400).json({ error: 'Invalid admin state payload' });
    return;
  }
  const saved = setAdminState(body);
  const publicMatches = getPublicMatches();
  broadcastSse('admin:update', saved);
  broadcastSse('public:matches', publicMatches);
  res.json({ ok: true, state: saved });
});

app.patch('/api/admin/matches/:id', (req, res) => {
  const match = req.body as MatchRecord | undefined;
  if (!match || !match.id) {
    res.status(400).json({ error: 'Invalid match payload' });
    return;
  }
  const matches = updateAdminMatch(req.params.id, match);
  if (!matches) {
    res.status(409).json({ error: 'Admin state not initialized yet' });
    return;
  }
  const publicMatches = getPublicMatches();
  broadcastSse('admin:update', getAdminState());
  broadcastSse('public:matches', publicMatches);
  res.json({ ok: true, matches });
});

app.post('/api/admin/reset', (_req, res) => {
  resetAllData();
  broadcastSse('admin:reset', { ok: true });
  res.json({ ok: true });
});

app.get('/api/public/matches', (_req, res) => {
  const matches = getPublicMatches();
  res.json({
    initialized: matches.length > 0,
    matches,
  });
});

app.post('/api/public/matches/seed', (req, res) => {
  const body = req.body as { matches?: PublicMatch[] } | undefined;
  if (!body || !Array.isArray(body.matches)) {
    res.status(400).json({ error: 'Invalid matches payload' });
    return;
  }
  const matches = seedPublicMatchesIfEmpty(body.matches);
  broadcastSse('public:matches', matches);
  res.json({ ok: true, matches });
});

app.put('/api/public/matches', (req, res) => {
  const body = req.body as { matches?: PublicMatch[] } | undefined;
  if (!body || !Array.isArray(body.matches)) {
    res.status(400).json({ error: 'Invalid matches payload' });
    return;
  }
  const matches = updatePublicMatches(body.matches);
  broadcastSse('public:matches', matches);
  res.json({ ok: true, matches });
});

app.listen(PORT, () => {
  console.log(`CricArena backend listening on http://localhost:${PORT}`);
});

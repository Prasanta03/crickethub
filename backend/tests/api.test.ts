import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import type { MatchRecord } from '../src/types/index.js';
import { hashPassword, signToken, verifyPassword, verifyToken } from '../src/utils/crypto.js';
import { mapAdminMatchToPublic } from '../src/utils/matchMapper.js';

process.env.NODE_ENV = 'test';

describe('Crypto helpers', () => {
  it('hashes and verifies passwords with scrypt', () => {
    const hash = hashPassword('secret123');
    assert.equal(verifyPassword('secret123', hash), true);
    assert.equal(verifyPassword('wrong', hash), false);
  });

  it('signs and verifies HMAC tokens', () => {
    const token = signToken({ sub: 'u1', email: 'a@b.com', role: 'Scorer' }, 'test-secret', 60);
    const decoded = verifyToken(token, 'test-secret');
    assert.ok(decoded);
    assert.equal(decoded.sub, 'u1');
    assert.equal(verifyToken(token, 'wrong-secret'), null);
  });
});

describe('CricArena API', () => {
  let server: Server;
  let baseUrl = '';

  before(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('returns health status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as { ok: boolean; database: string };
    assert.equal(data.ok, true);
    assert.equal(data.database, 'prisma-mysql');
  });

  it('blocks unauthenticated admin routes', async () => {
    const res = await fetch(`${baseUrl}/api/admin/users`);
    assert.equal(res.status, 401);
  });

  it('logs in seeded admin and verifies /me', async () => {
    const bad = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'arjun.mehta@cricarena.local', password: 'wrong' }),
    });
    assert.equal(bad.status, 401);

    const good = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'arjun.mehta@cricarena.local', password: 'admin123' }),
    });
    assert.equal(good.status, 200);
    const loginData = (await good.json()) as { token: string; user: { role: string } };
    assert.ok(loginData.token);
    assert.equal(loginData.user.role, 'League Director');

    const me = await fetch(`${baseUrl}/api/admin/auth/me`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert.equal(me.status, 200);
  });

  it('enforces RBAC so Scorer cannot manage admin users', async () => {
    const scorerToken = signToken(
      { sub: 'non-existent-scorer', email: 's@cric.local', role: 'Scorer' },
      'cricarena-dev-secret-change-in-prod',
      60,
    );
    const res = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Authorization: `Bearer ${scorerToken}` },
    });
    assert.equal(res.status, 401);
  });

  it('sends and verifies fan OTP', async () => {
    const sendRes = await fetch(`${baseUrl}/api/user/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+91 90000 11111' }),
    });
    assert.equal(sendRes.status, 200);
    const sendData = (await sendRes.json()) as { devOtp: string };
    assert.equal(sendData.devOtp.length, 4);

    const badVerify = await fetch(`${baseUrl}/api/user/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+91 90000 11111', code: '0000' }),
    });
    assert.equal(badVerify.status, 401);

    const okVerify = await fetch(`${baseUrl}/api/user/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+91 90000 11111', code: sendData.devOtp }),
    });
    assert.equal(okVerify.status, 200);
  });

  it('serves public matches, tournaments, teams, and leaderboards', async () => {
    const [mRes, tRes, tmRes, lbRes] = await Promise.all([
      fetch(`${baseUrl}/api/public/matches`),
      fetch(`${baseUrl}/api/public/tournaments`),
      fetch(`${baseUrl}/api/public/teams`),
      fetch(`${baseUrl}/api/public/leaderboards`),
    ]);
    assert.equal(mRes.status, 200);
    assert.equal(tRes.status, 200);
    assert.equal(tmRes.status, 200);
    assert.equal(lbRes.status, 200);
  });
});

describe('Match mapper during innings break', () => {
  it('hides unbatted second side score and keeps only innings1 in scorecard', () => {
    const match: MatchRecord = {
      id: 'match-break-1',
      matchNumber: 'Match 1',
      tournamentId: 't-1',
      tournamentName: 'Cup',
      teamAId: 'team-a',
      teamBId: 'team-b',
      teamAName: 'Alpha',
      teamACode: 'ALP',
      teamBName: 'Beta',
      teamBCode: 'BET',
      ground: 'Oval',
      scheduledTime: 'Today · 14:00',
      status: 'innings-break',
      oversLimit: 20,
      currentInnings: 2,
      innings1: {
        battingTeam: 'Alpha',
        runs: 145,
        wickets: 4,
        legalBalls: 120,
        extrasText: '6 (w 4, nb 2, b 0, lb 0)',
        powerplayText: '45/1',
        batters: [
          { playerId: 'a1', name: 'A Batter', runs: 72, balls: 45, fours: 8, sixes: 2, dismissal: 'not out', isOut: false },
        ],
        bowlers: [
          { playerId: 'b1', name: 'B Bowler', style: 'Right-arm fast', oversBalls: 24, maidens: 0, runs: 28, wickets: 2 },
        ],
      },
      innings2: {
        battingTeam: 'Beta',
        bowlingTeam: 'Alpha',
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        target: 146,
        dlsRevised: false,
        strikerId: '',
        nonStrikerId: '',
        currentBowlerId: '',
        prevOverBowlerId: '',
        isFreeHit: false,
        thisOverBalls: [],
        history: [],
        batters: [],
        bowlers: [],
        benchBatters: [],
      },
      summaryNote: 'Alpha 145/4',
    };

    const pub = mapAdminMatchToPublic(match);
    assert.equal(pub.status, 'live');
    assert.equal(pub.teamAScore, '145/4');
    assert.equal(pub.teamAOvers, '20.0 ov');
    assert.equal(pub.teamBScore, undefined);
    assert.equal(pub.teamBOvers, undefined);
    assert.equal(pub.currentBattingId, 'team-a');
    assert.equal(pub.innings.length, 1);
    assert.equal(pub.innings[0].teamName, 'Alpha');
    assert.equal(pub.innings[0].extrasTotal, 6);
    assert.equal(pub.innings[0].extrasDetail, '(w 4, nb 2, b 0, lb 0)');
  });
});

import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { hashPassword, signToken, verifyPassword, verifyToken } from '../src/utils/crypto.js';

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

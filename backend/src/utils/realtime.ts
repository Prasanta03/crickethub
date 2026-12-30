import Pusher from 'pusher';
import type { PublicMatch } from '../types/index.js';

let client: Pusher | null | undefined;

function getPusherClient(): Pusher | null {
  if (client !== undefined) return client;

  const appId = process.env.PUSHER_APP_ID;
  const key = process.env.PUSHER_KEY;
  const secret = process.env.PUSHER_SECRET;
  const cluster = process.env.PUSHER_CLUSTER;

  if (!appId || !key || !secret || !cluster) {
    client = null;
    return null;
  }

  client = new Pusher({
    appId,
    key,
    secret,
    cluster,
    useTLS: true,
  });
  return client;
}

export const PUSHER_CHANNEL = 'cricarena-live';
export const PUSHER_EVENT_MATCH_UPDATED = 'match-updated';

/**
 * Broadcasts a match update over Pusher Channels.
 * Falls back to sending just `{ matchId }` if the full payload approaches Pusher's 10 KB limit.
 */
export async function publishMatchUpdate(match: PublicMatch): Promise<void> {
  const pusher = getPusherClient();
  if (!pusher) return;

  try {
    const fullPayload = { match };
    const byteLength = Buffer.byteLength(JSON.stringify(fullPayload), 'utf8');
    const data = byteLength <= 9000 ? fullPayload : { matchId: match.id, status: match.status };
    await pusher.trigger(PUSHER_CHANNEL, PUSHER_EVENT_MATCH_UPDATED, data);
  } catch (err) {
    console.warn('[realtime] Pusher trigger failed:', err);
  }
}

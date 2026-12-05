import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { mintLiveEphemeralToken, type EphemeralSessionRequest } from './broker/tokenMinter.js';

const app = new Hono();

app.use(
  '/v1/*',
  cors({
    origin: process.env.ALLOWED_ORIGIN ?? '*',
    allowMethods: ['POST', 'GET', 'OPTIONS'],
  })
);

// Simple in-memory sliding-window rate limiter per tenant/IP
const requestLog = new Map<string, number[]>();
function allowRequest(key: string, maxPerMinute = 20): boolean {
  const now = Date.now();
  const recent = (requestLog.get(key) ?? []).filter((ts) => now - ts < 60_000);
  if (recent.length >= maxPerMinute) return false;
  recent.push(now);
  requestLog.set(key, recent);
  return true;
}

app.get('/health', (c) =>
  c.json({ status: 'ok', service: 'gemini-live-ephemeral-broker' })
);

app.post('/v1/live/ephemeral-token', async (c) => {
  const body = (await c.req.json()) as EphemeralSessionRequest;
  if (!body?.tenantId) {
    return c.json({ error: 'tenantId is required.' }, 400);
  }

  const rateKey = `${body.tenantId}:${c.req.header('x-forwarded-for') ?? 'local'}`;
  if (!allowRequest(rateKey)) {
    return c.json({ error: 'Rate limit exceeded. Try again in 60s.' }, 429);
  }

  const minted = await mintLiveEphemeralToken(
    body,
    process.env.GEMINI_API_KEY || undefined
  );
  return c.json(minted);
});

const port = Number(process.env.PORT ?? 8792);
serve({ fetch: app.fetch, port }, () => {
  console.log(`[gemini-live-ephemeral-broker] listening on http://localhost:${port}`);
});

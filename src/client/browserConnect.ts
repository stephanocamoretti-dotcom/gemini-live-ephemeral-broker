import { GoogleGenAI } from '@google/genai';

/**
 * Browser-safe helper: fetches a single-use Ephemeral Token from your broker
 * and opens a direct WebSocket to Gemini Live API without any raw API key in client code.
 */
export async function connectWithEphemeralBroker(brokerUrl: string, tenantId: string) {
  const res = await fetch(`${brokerUrl}/v1/live/ephemeral-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenantId, model: 'gemini-3.8-live', voiceName: 'Aoede' }),
  });

  if (!res.ok) {
    throw new Error(`Broker error (${res.status}): ${await res.text()}`);
  }

  const { token, model } = (await res.json()) as { token: string; model: string };

  const ai = new GoogleGenAI({
    apiKey: token,
    httpOptions: { apiVersion: 'v1beta' },
  });

  return ai.live.connect({
    model,
    callbacks: {
      onopen: () => console.log('Connected via constrained ephemeral token'),
      onmessage: (msg) => console.log('Live message:', msg),
      onerror: (err) => console.error('Live error:', err),
      onclose: () => console.log('Live session closed'),
    },
  });
}

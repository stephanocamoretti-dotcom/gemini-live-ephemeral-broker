<p align="right">
  <a href="./README.es.md">🇪🇸 Leer en Español</a>
</p>

<p align="center">
  <img src="./assets/banner.svg" alt="Gemini Live Ephemeral Broker Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Gemini_Live_API-Ephemeral_Tokens-34D399?style=for-the-badge&logo=google&logoColor=white" alt="Ephemeral Tokens" />
  <img src="https://img.shields.io/badge/Hono-Edge_Broker-38BDF8?style=for-the-badge&logo=hono&logoColor=white" alt="Hono" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" />
</p>

# gemini-live-ephemeral-broker

An edge-ready **Ephemeral Token Broker** in **TypeScript + Hono + `@google/genai`** for production **Gemini Live API** voice and vision apps. Instead of exposing a long-lived `GEMINI_API_KEY` in browser bundles, this service mints short-lived, single-use `auth_tokens/...` credentials with server-locked `liveConnectConstraints` (model, voice, system prompt, and session resumption) and per-tenant rate limiting.

---

## Why Ephemeral Tokens + Server Constraints

<p align="center">
  <img src="./assets/ephemeral-auth-comparison.svg" alt="Exposed Key vs Ephemeral Token Broker" width="100%" />
</p>

---

## Token Minting & Direct WSS Flow

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Browser Voice Client
    participant Broker as Hono Ephemeral Broker
    participant GoogleAuth as Gemini authTokens.create
    participant LiveWSS as Gemini Live WebSocket

    Browser->>Broker: POST /v1/live/ephemeral-token
    Broker->>GoogleAuth: Mint 1-use token with locked constraints
    GoogleAuth-->>Broker: auth_tokens/...
    Broker-->>Browser: Short-lived token
    Browser->>LiveWSS: Direct low-latency audio WSS using token
```

---

## Quick Start

```bash
git clone https://github.com/stephanocamoretti-dotcom/gemini-live-ephemeral-broker.git
cd gemini-live-ephemeral-broker
npm install
cp .env.example .env
# Add GEMINI_API_KEY (or leave blank for dry-run inspection)
npm run dev
```

Mint a constrained token:

```bash
curl -X POST http://localhost:8792/v1/live/ephemeral-token \
  -H "Content-Type: application/json" \
  -d '{ "tenantId": "aureum_ecom", "model": "gemini-3.8-live", "voiceName": "Aoede" }'
```

---

## Scaling Ideas for Production

1. **Cloudflare Workers + Upstash Redis**: Deploy `src/server.ts` to Cloudflare Workers and back `allowRequest()` with Upstash Redis rate limiting for multi-region abuse protection.
2. **JWT Auth Middleware**: Require a signed Supabase / Clerk JWT before minting a Gemini Live token so only authenticated users or paying subscribers can open voice sessions.
3. **Live Translation Mode**: Pass `model: "gemini-4-live-translate"` with `translationConfig` locked on the server for real-time multilingual support desks.

---

## References

- [Ephemeral Tokens in Gemini Live API — Google AI Studio](https://aistudio.google.com/docs/live-api/ephemeral-tokens)
- [Live Translation with Gemini Live API (`gemini-4-live-translate`)](https://aistudio.google.com/docs/live-api/live-translate)
- [Gemini Live API Overview — Google AI for Developers](https://ai.google.dev/gemini-api/docs/live)

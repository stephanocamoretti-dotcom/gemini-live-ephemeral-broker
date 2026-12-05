<p align="right">
  <a href="./README.md">🇺🇸 Read in English</a>
</p>

<p align="center">
  <img src="./assets/banner.svg" alt="Banner de Gemini Live Ephemeral Broker" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Gemini_Live_API-Ephemeral_Tokens-34D399?style=for-the-badge&logo=google&logoColor=white" alt="Ephemeral Tokens" />
  <img src="https://img.shields.io/badge/Hono-Edge_Broker-38BDF8?style=for-the-badge&logo=hono&logoColor=white" alt="Hono" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="Licencia MIT" />
</p>

# gemini-live-ephemeral-broker

**Broker Edge de Tokens Efímeros** en **TypeScript + Hono + `@google/genai`** para llevar aplicaciones de voz y visión con **Gemini Live API** a producción. En lugar de exponer tu `GEMINI_API_KEY` en el navegador, este servicio emite credenciales `auth_tokens/...` de un solo uso y corta duración con `liveConnectConstraints` bloqueados desde el servidor (modelo, voz, *system prompt* y *session resumption*) más *rate limiting* por inquilino.

---

## Por qué usar Tokens Efímeros + Restricciones en Servidor

<p align="center">
  <img src="./assets/ephemeral-auth-comparison.svg" alt="API Key expuesta vs Broker de Tokens Efímeros" width="100%" />
</p>

---

## Flujo de Emisión y Conexión WSS

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Cliente Voz en Navegador
    participant Broker as Broker Hono Efímero
    participant GoogleAuth as Gemini authTokens.create
    participant LiveWSS as WebSocket Gemini Live

    Browser->>Broker: POST /v1/live/ephemeral-token
    Broker->>GoogleAuth: Emite token de 1 uso con restricciones
    GoogleAuth-->>Broker: auth_tokens/...
    Broker-->>Browser: Token temporal seguro
    Browser->>LiveWSS: Conexión WSS directa de baja latencia
```

---

## Inicio rápido

```bash
git clone https://github.com/stephanocamoretti-dotcom/gemini-live-ephemeral-broker.git
cd gemini-live-ephemeral-broker
npm install
cp .env.example .env
# Agrega GEMINI_API_KEY (o déjalo vacío para probar en modo dry-run)
npm run dev
```

---

## Ideas de escalado para producción

1. **Cloudflare Workers + Upstash Redis**: Despliega `src/server.ts` en Cloudflare Workers y respalda `allowRequest()` con Redis para proteger tu cuota ante picos de tráfico.
2. **Middleware JWT**: Exige un JWT válido de Supabase o Clerk antes de emitir el token efímero para limitar sesiones de voz a usuarios autenticados.
3. **Traducción en vivo**: Configura `gemini-4-live-translate` con `translationConfig` bloqueado desde el servidor para soporte multilingüe en tiempo real.

---

## Referencias

- [Tokens Efímeros en Gemini Live API — Google AI Studio](https://aistudio.google.com/docs/live-api/ephemeral-tokens)
- [Traducción en vivo con Gemini Live API (`gemini-4-live-translate`)](https://aistudio.google.com/docs/live-api/live-translate)
- [Resumen oficial de Gemini Live API — Google AI for Developers](https://ai.google.dev/gemini-api/docs/live)

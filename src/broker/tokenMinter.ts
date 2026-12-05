import { GoogleGenAI, Modality } from '@google/genai';

export interface EphemeralSessionRequest {
  tenantId: string;
  model?: 'gemini-3.8-live' | 'gemini-3.8-live-extended-thinking' | 'gemini-4-live-translate';
  voiceName?: string;
  systemInstruction?: string;
  ttlMinutes?: number;
  uses?: number;
}

export async function mintLiveEphemeralToken(
  req: EphemeralSessionRequest,
  apiKey?: string
) {
  const model = req.model ?? 'gemini-3.8-live';
  const ttlMinutes = Math.min(30, Math.max(1, req.ttlMinutes ?? 15));
  const uses = Math.min(5, Math.max(1, req.uses ?? 1));

  const expireTime = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();
  const newSessionExpireTime = new Date(Date.now() + 60 * 1000).toISOString();

  const tokenConfig = {
    uses,
    expireTime,
    newSessionExpireTime,
    liveConnectConstraints: {
      model,
      config: {
        sessionResumption: {},
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: req.voiceName ?? 'Aoede',
            },
          },
        },
        systemInstruction: {
          parts: [
            {
              text:
                req.systemInstruction ??
                `You are a secure, low-latency Voice AI assistant for tenant ${req.tenantId}. Keep responses concise.`,
            },
          ],
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      },
    },
  };

  if (!apiKey) {
    return {
      mode: 'dry_run',
      token: 'auth_tokens/dry_run_example_token',
      expireTime,
      newSessionExpireTime,
      constraints: tokenConfig.liveConnectConstraints,
    };
  }

  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1beta' },
  });

  const created = await client.authTokens.create({
    config: tokenConfig,
  });

  return {
    mode: 'live',
    token: created.name,
    expireTime,
    newSessionExpireTime,
    model,
  };
}

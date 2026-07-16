// ─── ElevenLabs TTS Wrapper ──────────────────────────────────────────
// Text-to-Speech via ElevenLabs Turbo
// In mock mode, just logs the text that would be spoken.

import { loadConfig } from "./config.ts";

export interface TTSClient {
  /** Convert text to audio buffer */
  synthesize(text: string): Promise<Buffer>;
  /** Close the TTS connection */
  close(): void;
}

/** Create ElevenLabs TTS client */
export function createElevenLabsClient(): TTSClient | null {
  const config = loadConfig();

  if (!config.ELEVENLABS_API_KEY) {
    console.log("ℹ️  No ELEVENLABS_API_KEY — running in mock TTS mode");
    return createMockTTS();
  }

  console.log("✅ ElevenLabs client configured (key loaded)");
  return createMockTTS(); // Mock for prototype — real integration in Phase 2
}

/** Mock TTS for prototype — just logs the text */
function createMockTTS(): TTSClient {
  return {
    async synthesize(text: string): Promise<Buffer> {
      // In mock mode, just return the text length as a tiny buffer
      const textBytes = Buffer.from(text, "utf-8");
      return textBytes;
    },
    close(): void {
      // no-op
    },
  };
}
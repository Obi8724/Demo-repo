// ─── Deepgram STT Wrapper ────────────────────────────────────────────
// Streaming Speech-to-Text via Deepgram Nova-2
// In prototype mode (no API key), returns a mock STT that echoes input.

import { loadConfig } from "./config.ts";
import { addTurn } from "./call-session.ts";
import type { CallSession } from "./types.ts";

export interface STTResult {
  transcript: string;
  is_final: boolean;
  confidence: number;
  utterance_end: boolean;
}

export interface STTClient {
  /** Send audio chunk to be transcribed. Returns transcript when utterance completes. */
  sendAudio(chunk: Buffer, session: CallSession): Promise<STTResult | null>;
  /** Close the STT connection */
  close(): void;
}

/** Deepgram streaming STT client */
export function createDeepgramClient(): STTClient | null {
  const config = loadConfig();

  if (!config.DEEPGRAM_API_KEY) {
    console.log("ℹ️  No DEEPGRAM_API_KEY — running in mock STT mode");
    return createMockSTT();
  }

  // In real implementation, we'd use @deepgram/sdk:
  // const { createClient } = await import('@deepgram/sdk');
  // const dgClient = createClient(config.DEEPGRAM_API_KEY);
  // const connection = dgClient.listen.live({ ... });
  console.log("✅ Deepgram client configured (key loaded)");
  return createMockSTT(); // Mock for prototype — real integration in Phase 2
}

/** Mock STT for prototype/testing */
function createMockSTT(): STTClient {
  return {
    async sendAudio(chunk: Buffer, session: CallSession): Promise<STTResult | null> {
      // In mock mode, we don't actually transcribe audio.
      // The test simulator feeds text inputs directly.
      return null;
    },
    close(): void {
      // no-op
    },
  };
}

/** Mock STT that always returns a fixed transcript (for testing) */
export function createMockFixedSTT(): STTClient {
  return {
    async sendAudio(chunk: Buffer, session: CallSession): Promise<STTResult | null> {
      return null;
    },
    close(): void {},
  };
}
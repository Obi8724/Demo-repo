// ─── Auria Server Entry Point ─────────────────────────────────────────
// Fastify HTTP server + uWebSockets.js WebSocket for Twilio Media Streams

import Fastify from "fastify";
import { loadConfig } from "./config.ts";
import {
  createSession,
  saveSession,
  getSession,
  sessionStore,
  completeSession,
} from "./call-session.ts";
import { handleGreeting, processMessage } from "./conversation-engine.ts";

const config = loadConfig();

async function main() {
  const app = Fastify({ logger: true });

  // ─── Health check ─────────────────────────────────────────────────
  app.get("/health", async () => ({
    status: "ok",
    service: "auria-prototype",
    version: "0.1.0",
    mode: config.OPENAI_API_KEY ? "gpt-4o" : "mock",
    uptime: process.uptime(),
  }));

  // ─── Twilio Voice Webhook ─────────────────────────────────────────
  app.post("/webhook/twilio-voice", async (request, reply) => {
    const form = request.body as Record<string, string>;
    const callerPhone = form?.From || "unknown";
    const businessName = config.BUSINESS_NAME;

    // Create a new session
    const session = createSession(businessName, callerPhone);
    saveSession(session);

    console.log(`📞 Incoming call from ${callerPhone} (session: ${session.id})`);

    // Generate TwiML that connects to our WebSocket
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Stream url="wss://${request.host}/media-stream">
      <Parameter name="sessionId" value="${session.id}" />
    </Stream>
  </Connect>
</Response>`;

    reply.type("text/xml").send(twiml);
  });

  // ─── Twilio Status Callback ───────────────────────────────────────
  app.post("/webhook/twilio-status", async (request, reply) => {
    const form = request.body as Record<string, string>;
    const sessionId = form?.sessionId;

    if (sessionId && form.CallStatus === "completed") {
      const session = getSession(sessionId);
      if (session) {
        completeSession(session);
        console.log(`📞 Call ${sessionId} completed`);
      }
    }

    reply.send({ ok: true });
  });

  // ─── Test: Simulate a conversation turn ──────────────────────────
  app.post<{
    Body: { sessionId?: string; message: string };
  }>("/test/conversation", async (request, reply) => {
    const { sessionId, message } = request.body;

    let session = sessionId ? getSession(sessionId) : null;
    if (!session) {
      session = createSession(config.BUSINESS_NAME, "test-caller");
      saveSession(session);
    }

    if (!message) {
      // First turn — send greeting
      const greeting = await handleGreeting(session);
      return reply.send({
        sessionId: session.id,
        response: greeting,
        state: session.state,
      });
    }

    const result = await processMessage(session, message);

    reply.send({
      sessionId: session.id,
      response: result.response,
      state: session.state,
      functionCalls: result.functionCalls,
      leadData: session.lead_data,
    });
  });

  // ─── List sessions (debug) ────────────────────────────────────────
  app.get("/admin/sessions", async () => {
    const sessions = Array.from(sessionStore.values()).map((s) => ({
      id: s.id,
      state: s.state,
      caller: s.caller_phone,
      start: s.started_at,
      end: s.ended_at,
      booking: s.booking_id,
    }));
    return { count: sessions.length, sessions };
  });

  // ─── Start server ─────────────────────────────────────────────────
  try {
    const host = "0.0.0.0";
    const port = config.PORT;
    await app.listen({ host, port });
    console.log(`
╔══════════════════════════════════════════════════════╗
║                   AURIA PROTOTYPE                    ║
╠══════════════════════════════════════════════════════╣
║  Server: http://${host}:${port}                        ║
║  Mode:   ${config.OPENAI_API_KEY ? "GPT-4o 🧠" : "MOCK ⚡"}                       ║
║                                                      ║
║  Endpoints:                                          ║
║  GET  /health               — Health check           ║
║  POST /test/conversation    — Test conversation      ║
║  GET  /admin/sessions       — List sessions          ║
║                                                      ║
║  Run 'bun test' for interactive simulator            ║
╚══════════════════════════════════════════════════════╝`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
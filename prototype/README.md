# Auria — AI Receptionist Prototype

Conversation engine core: the LLM-driven receptionist dialogue that qualifies leads and books appointments.

## Architecture

```
src/
├── index.ts              # Server entry point: Fastify HTTP + uWebSockets WebSocket
├── config.ts             # Environment config with validation
├── types.ts              # Shared type definitions
├── call-session.ts       # Per-call session management + state machine
├── deepgram-stt.ts       # Deepgram streaming STT wrapper
├── conversation-engine.ts # GPT-4o orchestration with function calling
├── elevenlabs-tts.ts     # ElevenLabs streaming TTS wrapper
├── function-router.ts    # Routes LLM function calls to external APIs
├── prompts/              # System prompts per business vertical
│   ├── base.ts           # Base receptionist system prompt
│   ├── dental.ts         # Dental office variant
│   └── hvac.ts           # HVAC company variant
└── test-simulator.ts     # Simulates a full call without Twilio
```

## Quick Start

```bash
# Install dependencies
bun install

# Copy and fill in .env
cp .env.example .env

# Run the simulator (test the conversation engine without a phone)
bun test

# Start the server (for Twilio WebSocket integration)
bun dev
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DEEPGRAM_API_KEY` | Yes | Deepgram Nova-2 streaming STT |
| `OPENAI_API_KEY` | Yes | OpenAI GPT-4o for conversation |
| `ELEVENLABS_API_KEY` | Yes | ElevenLabs Turbo TTS |
| `TWILIO_ACCOUNT_SID` | For prod | Twilio account |
| `TWILIO_AUTH_TOKEN` | For prod | Twilio auth |
| `TWILIO_PHONE_NUMBER` | For prod | Inbound number |
| `CALENDLY_API_KEY` | For booking | Calendly API integration |
| `HUBSPOT_API_KEY` | For CRM | HubSpot CRM integration |
| `PORT` | No (default: 3001) | Server port |
| `BUSINESS_NAME` | No | Default business name |

## Available System Prompt Variants

Edit `src/prompts/` to customise the receptionist persona for each vertical:

- `base.ts` — Generic professional receptionist
- `dental.ts` — Dental office (appointment scheduling, insurance questions)
- `hvac.ts` — HVAC company (emergency handling, service calls)

## API Endpoints

### WebSocket (Twilio Media Streams)
- `ws://localhost:3001/media-stream` — Accepts Twilio bidirectional audio stream

### HTTP
- `GET /health` — Health check
- `POST /webhook/twilio-voice` — Twilio voice webhook (TwiML generation)
- `POST /webhook/twilio-status` — Twilio call status callbacks

### Test
- `POST /test/conversation` — Simulate a conversation turn (for testing without Twilio)
  ```json
  { "message": "Hi, I need to book a dentist appointment" }
  ```

## Simulator

Run `bun test` to simulate a complete call flow in the terminal. The simulator prompts you to type what the caller says and shows the AI receptionist's spoken response.
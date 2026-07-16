# Auria — AI Receptionist Stack Research & Architecture
**Date:** 2026-07-15  
**Author:** Voice AI Engineer  
**Status:** Complete — recommendations ready for prototyping

---

## 1. Executive Summary

Auria is a 24/7 AI receptionist for high-volume, appointment-driven local businesses. After evaluating the 2025/2026 AI voice agent landscape across telephony, speech-to-text, LLM conversation, text-to-speech, CRM, and calendar, we recommend a **best-of-breed assembled stack** centered on **Twilio (telephony)** + **Deepgram (STT)** + **OpenAI GPT-4o (LLM)** + **ElevenLabs (TTS)** + **Calendly (booking)** + **HubSpot (CRM)**.

**Why assemble rather than buy an all-in-one platform?** Control, cost predictability at scale, and the ability to deeply customise the receptionist persona for each vertical (dentist, HVAC, med spa, etc.).

---

## 2. Technology Evaluation

### 2.1 Telephony

| Platform | Pricing | Latency | Custom Voice Flows | PSTN | SMS | Verdict |
|---|---|---|---|---|---|---|
| **Twilio** | ~$0.014/min inbound, ~$0.013/min outbound | Medium (build-your-own) | Full control via Media Streams + WebSocket | ✅ | ✅ | **RECOMMENDED** — mature, flexible, lowest per-minute cost at scale |
| **Vapi** | ~$0.05–0.07/min (all-in) | ~800ms (fast, turnkey) | Built-in voice agent SDK | ✅ | ❌ | Good for quick launch, but expensive at high volume and less customisable |
| **Retell AI** | ~$0.08/min + LLM costs | ~1s | Agent builder UI | ✅ | ❌ | Good UX but higher cost, limited CRM/calendar native sync |
| **Bland AI** | ~$0.09/min | ~1.2s | Template-based | ✅ | Limited | Fast setup, least flexible. Hard to customise flows deeply |
| **Twilio + custom** | ~$0.02/min (telephony) + STT/LLM/TTS | ~1.5s (our control) | Fully custom | ✅ | ✅ | **Best at scale** — can optimise each layer independently |

**Decision:** We build on **Twilio Media Streams** (WebSocket audio streaming) + **Twilio SIP Trunking** for inbound calls. This gives us:
- Full control over the call flow
- Lowest marginal cost at high volume ($0.02/min vs $0.07+/min on platforms)
- SMS capability built in for follow-ups
- Mature ecosystem (Node.js SDK, webhooks, TwiML)

### 2.2 Speech-to-Text (STT)

| Platform | Pricing | Real-time | Accuracy | Languages | Verdict |
|---|---|---|---|---|---|
| **Deepgram Nova-2** | $0.0043/min (pre-recorded), $0.0059/min (streaming) | ✅ ~300ms | SOTA (95%+ with custom models) | 30+ | **RECOMMENDED** — fastest + most accurate for real-time |
| **OpenAI Whisper** | $0.006/min (API) | ❌ (async only via API) | Excellent (94%+) | 97+ | Great accuracy but no real-time streaming from API |
| **Whisper (self-hosted)** | Free (compute cost ~$0.001/min) | ✅ (with GPU) | 94% | 97+ | Too unreliable for production — GPU variability, maintenance burden |
| **AssemblyAI** | $0.0075/min (real-time) | ✅ ~500ms | 93%+ | 18+ | Solid but more expensive, slower than Deepgram |

**Decision:** **Deepgram Nova-2** streaming. For a receptionist, real-time low latency is critical — the agent needs to know when the caller pauses, interrupts, or finishes speaking (end-of-utterance detection). Deepgram's `utterance_end` webhook solves this natively.

### 2.3 LLM / Conversation Engine

| Model | Cost (per 1M tokens in/out) | Voice-optimised | Function Calling | Latency | Verdict |
|---|---|---|---|---|---|
| **OpenAI GPT-4o** | $2.50 / $10.00 | ✅ (low latency, good at dialogue) | ✅ Excellent | ~500ms TTFT | **RECOMMENDED** — best balance of quality, speed, cost |
| **OpenAI GPT-4o-mini** | $0.15 / $0.60 | ✅ | ✅ Good | ~300ms TTFT | Great for simpler flows, but may lack nuance for lead qualification |
| **Anthropic Claude 3.5 Sonnet** | $3.00 / $15.00 | ⚠️ Good but not optimised for low latency | ✅ Good | ~800ms TTFT | Excellent reasoning but higher latency for real-time voice |
| **DeepSeek V3** | $0.50 / $2.00 | ⚠️ Not optimised | ⚠️ Limited | ~600ms TTFT | Cheaper but less reliable function calling |
| **Fine-tuned Llama 3 8B** | ~$0.001/min (compute) | ⚠️ Needs work | ⚠️ Needs work | ~200ms (local) | Too much engineering effort for initial build |

**Decision:** **GPT-4o** for the main conversation agent. Its native support for function calling (for appointment booking, CRM lookup), low latency, and excellent dialogue quality make it ideal for a receptionist. We'll use **structured output mode** for deterministic lead-qualification data extraction.

### 2.4 Text-to-Speech (TTS)

| Platform | Pricing | Quality | Latency | Voices | Verdict |
|---|---|---|---|---|---|
| **ElevenLabs** | $1.00/1M chars (Turbo) | ✅✅ Best-in-class (natural, emotional) | ~200ms (Turbo) | 100+ / Custom voice cloning | **RECOMMENDED** — most natural voice for receptionist |
| **Play.ht** | $1.50/1M chars | ✅ Good | ~400ms | 900+ | More voices but less natural than ElevenLabs |
| **Cartesia Sonic** | $0.50/1M chars | ✅ Excellent (new contender) | ~150ms (fastest) | 20+ | Very fast, good quality. Promising but newer |
| **OpenAI TTS (tts-1-hd)** | $0.015/min | ✅ Good | ~500ms | 6+ | Good but limited voices, higher latency |
| **Deepgram TTS (Aura)** | $0.005/min (deepgram customers) | ⚠️ Decent | ~300ms | 20+ | Good price but quality isn't ElevenLabs-level |

**Decision:** **ElevenLabs Turbo** for primary TTS. Low latency (~200ms), exceptional voice quality for a warm, professional receptionist persona. Voice cloning allows us to create a consistent brand voice for each client vertical. **Cartesia Sonic** as backup if we need lower latency.

### 2.5 CRM Integrations

| Platform | Target Customers | API Quality | OpenAPI/SDK | Verdict |
|---|---|---|---|---|
| **HubSpot** | Med spas, dental, home services | ✅ Excellent (well-documented REST + GraphQL) | ✅ Node.js SDK | **Primary** — most SMB-friendly, free tier available |
| **Salesforce** | Large enterprises, law firms | ⚠️ Complex (SOAP + REST) | ✅ SDK | For enterprise clients only — overkill for SMBs |
| **Pipedrive** | Sales teams, small agencies | ✅ Good REST API | ✅ Node.js SDK | Good alternative for simpler needs |
| **GoHighLevel** | Marketing agencies, home services | ✅ Unified API | ✅ SDK | Very popular with local businesses — strong candidate |
| **Generic** | Any client | — | — | Build connector abstraction layer |

**Decision:** Build a **CRM abstraction layer** in our conversation engine. Start with **HubSpot** as primary (most SMB SaaS adoption), then add **GoHighLevel** (huge in local services), then **Pipedrive** and **Salesforce** as demand dictates.

### 2.6 Calendar / Booking

| Platform | Pricing | API | Native Scheduling | Verdict |
|---|---|---|---|---|
| **Calendly** | Free tier (1 event type), $10/mo (Pro) | ✅ REST API, webhooks | ✅ Built-in availability, reminders, timezone | **RECOMMENDED** — most SMBs already use it |
| **Google Calendar** | Free (Gmail) | ✅ Google Calendar API | ⚠️ Need to build booking UI | More dev work but deeper control |
| **Acuity Scheduling** | $15/mo | ✅ REST API | ✅ Built-in intake forms | Good for professional services |
| **Built-in booking** | Free (dev cost) | — | ⚠️ Build from scratch | Too much engineering for v1 |

**Decision:** **Calendly** for v1. Most of our target customers already have or know Calendly. We embed it in the call flow — the LLM books via Calendly API, and availability is managed by Calendly. For v2, we add Google Calendar direct integration for clients who don't use Calendly.

---

## 3. Build vs. Buy Recommendations

### Buy (Don't Build)
| Component | Why Buy |
|---|---|
| **STT (Deepgram)** | Commodity API — building competitive accuracy requires years of ML research |
| **TTS (ElevenLabs)** | Same as STT — voice quality is their core competency |
| **LLM (OpenAI GPT-4o)** | Foundation model — building equivalent would cost $100M+ |
| **Telephony (Twilio)** | PSTN connectivity is a regulated utility — not worth building |
| **Calendar (Calendly)** | Scheduling UI, availability management, timezone handling are deceptively complex |
| **CRM sync** | Each CRM is a well-documented API — worth integrating but not replacing |

### Build (Don't Buy)
| Component | Why Build |
|---|---|
| **Orchestration layer** | Central brain that routes audio streams, manages conversation state, calls LLM, books appointments, syncs CRM — this is our core IP |
| **Call flow logic** | The receptionist script, lead qualification rules, escalation logic — unique per client vertical |
| **Conversation state machine** | Tracks where in the call we are (greeting → qualification → booking → follow-up prompt) — needs to be ours |
| **Client dashboard** | Web UI for clients to see call logs, listen to recordings, manage settings — our product surface |
| **Follow-up automation** | SMS/email cadence after missed calls or booked appointments — adds value beyond raw call handling |

---

## 4. Architecture — Call Flow

### 4.1 High-Level Flow Diagram (Text)

```
INCOMING CALL
      │
      ▼
┌─────────────────────────────────────────────────────────┐
│                    TWILIO                              │
│  • Answers inbound call via SIP Trunk / Twilio Number   │
│  • Streams bidirectional audio via WebSocket            │
│    (Twilio Media Streams — µ-law PCM to server)         │
│  • Sends SMS follow-ups via Twilio SMS API              │
└────────────────────┬────────────────────────────────────┘
                     │ (WebSocket audio)
                     ▼
┌─────────────────────────────────────────────────────────┐
│               AURIA ORCHESTRATION SERVER                │
│  (Node.js + Fastify / WebSocket server)                 │
│                                                         │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐   │
│  │ Audio Stream │  │ Conversation │  │ Session     │   │
│  │ Manager      │  │ State Machine│  │ Manager     │   │
│  │ (buffers,    │  │ (greeting →  │  │ (tracks     │   │
│  │  VAD,  )     │  │  qualify →   │  │  caller,    │   │
│  │              │  │  book → done)│  │  context)   │   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬──────┘   │
│         │                 │                  │          │
│         ▼                 ▼                  ▼          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Deepgram STT │  │ GPT-4o       │  │ ElevenLabs   │  │
│  │ (streaming)  │  │ (function    │  │ TTS (Turbo)  │  │
│  │              │  │  calling)    │  │              │  │
│  │ Audio→Text   │  │ Text→Intent  │  │ Text→Audio   │  │
│  └──────────────┘  └──────┬───────┘  └──────────────┘  │
│                           │                             │
│                           ▼                             │
│                    ┌──────────────┐                     │
│                    │ Function     │                     │
│                    │ Router       │                     │
│                    │              │                     │
│                    │ • Lookup     │                     │
│                    │   customer   │                     │
│                    │ • Check      │                     │
│                    │   availability│                    │
│                    │ • Book       │                     │
│                    │   appointment │                    │
│                    │ • Create     │                     │
│                    │   contact    │                     │
│                    └──────┬───────┘                     │
└───────────────────────────┼─────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                  │
          ▼                 ▼                  ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  CALENDLY    │   │  HUBSPOT     │   │  TWILIO SMS  │
│  • Check     │   │  • Create/   │   │  • Follow-up │
│    avail.    │   │    update    │   │    messages  │
│  • Book slot │   │    contact   │   │  • Confirma- │
│  • Reschedule│   │  • Log call  │   │    tion SMS  │
│              │   │  • Create    │   │  • Reminders │
│              │   │    deal      │   │              │
└──────────────┘   └──────────────┘   └──────────────┘
```

### 4.2 Detailed Call Flow — State Machine

```
[CALL INCOMING]
    │
    ▼
┌───────────────────────────────────────────────────────┐
│ 1. GREETING                                           │
│    → "Thanks for calling [Business Name]!"            │
│    → TTS: Friendly, professional                      │
│    → Collect: business being called (from inbound #)   │
│    → State: GREETING                                   │
│                                                        │
│    → Caller says: "Hi, I need a dentist appointment"   │
│    → STT → LLM → extract intent                        │
└────────────────────────┬───────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│ 2. LEAD QUALIFICATION                                 │
│    → LLM asks structured questions:                   │
│      • "Are you a new or existing patient/client?"    │
│      • "What service are you looking for?"            │
│      • "When are you hoping to come in?"              │
│      • "What's your name and phone number?"           │
│    → Extract structured data via function calling:    │
│      { name, phone, service_needed, is_new,           │
│        preferred_date_time, urgency, lead_score }     │
│    → State: QUALIFYING                                 │
│                                                        │
│    → Edge cases:                                       │
│      • Caller is angry/difficult → flag for human     │
│      • Caller needs emergency → route immediately     │
│      • Wrong number → polite hang-up                  │
│      • Language mismatch → detect + flag              │
└────────────────────────┬───────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│ 3. AVAILABILITY CHECK                                  │
│    → Orchestrator calls Calendly API                   │
│    → Gets available slots for requested service        │
│    → If slots exist: "We have [day] at [time]..."     │
│    → If no slots: "The next available is..."           │
│    → State: CHECKING_AVAILABILITY                       │
└────────────────────────┬───────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│ 4. BOOKING                                             │
│    → LLM presents options, caller chooses               │
│    → Orchestrator creates booking via Calendly API     │
│    → Confirms: "You're booked for [time] on [date]"   │
│    → State: BOOKING                                     │
└────────────────────────┬───────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│ 5. CRM SYNC (async, non-blocking)                     │
│    → If new customer: Create contact in HubSpot       │
│    → If existing: Update with call notes              │
│    → Create activity log (call recording link)        │
│    → Create Deal if qualified lead                    │
│    → State: SYNCING (background)                       │
└────────────────────────┬───────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│ 6. FOLLOW-UP SCHEDULING                                │
│    → Immediate: SMS confirmation of booking            │
│    → 24h before: SMS + email reminder                  │
│    → If no booking: "We missed you — reply to book"   │
│    → State: FOLLOW_UP (background)                      │
└────────────────────────┬───────────────────────────────┘
                         │
                         ▼
┌───────────────────────────────────────────────────────┐
│ 7. CALL END                                            │
│    → Final prompt: "Anything else I can help with?"   │
│    → Thank you + goodbye from LLM                      │
│    → Hang up (Twilio Hangup verb)                      │
│    → Generate call summary                             │
│    → Log to database                                   │
│    → State: COMPLETED                                   │
└────────────────────────────────────────────────────────┘
```

### 4.3 Data Flow Timing Diagram

```
Caller         Twilio        Auria Server     Deepgram    GPT-4o    ElevenLabs   Calendly   HubSpot
  │              │               │                │          │          │           │          │
  │── Inbound ──▶│──WebSocket───▶│                │          │          │           │          │
  │              │   (audio)     │                │          │          │           │          │
  │              │               │──audio stream──▶│          │          │           │          │
  │              │               │◀─transcript─────│          │          │           │          │
  │              │               │──transcript─────▶│          │          │           │          │
  │              │               │◀──response──────│          │          │           │          │
  │              │               │──response text──▶          │          │           │          │
  │              │               │◀─────audio─────────────────│          │           │          │
  │              │◀──WebSocket───│                            │          │           │          │
  │              │   (audio)     │                            │          │           │          │
  │◀────audio────│               │                            │          │           │          │
  │              │               │                            │          │           │          │
  │──speech─────▶│──WebSocket───▶│──stream──▶───▶───▶───▶     │          │           │          │
  │              │               │ (continuous loop)          │          │           │          │
  │              │               │                            │          │           │          │
  │              │               │ (When booking intent detected)       │           │          │
  │              │               │                            │          │──check────▶│          │
  │              │               │                            │          │◀─avail─────│          │
  │              │               │                            │          │──create───▶│          │
  │              │               │                            │          │◀─confirmed─│          │
  │              │               │                            │          │           │──sync───▶│
  │              │               │                            │          │           │◀─done────│
  │              │               │                            │          │           │          │
  │◀──bye────────│◀──────────────│                            │          │           │          │
  │              │               │                            │          │           │          │
```

---

## 5. Conversation Engine — Detailed Design

### 5.1 System Prompt Architecture

The LLM system prompt is dynamically constructed per call:

```
You are Auria, an AI receptionist for [Business Name].
Business info: {type}, {hours}, {services}, {location}

Your role:
1. Greet warmly — "Thanks for calling [Business Name]!"
2. Qualify the lead — ask structured questions
3. Book appointments — confirm time, date, service
4. Handle objections — pricing, rescheduling, info requests
5. Escalate when appropriate — angry callers, complex questions

Rules:
- NEVER claim to be human
- Keep responses under 2 sentences when possible
- Always confirm details before booking
- If unsure, say "Let me transfer you to a team member"
- Be warm but efficient — this is a business call

Extract this JSON when you have enough info:
{
  "lead_name": string | null,
  "lead_phone": string | null,
  "service_interest": string | null,
  "is_new_customer": boolean | null,
  "preferred_date": string | null,
  "preferred_time": string | null,
  "urgency": "emergency" | "soon" | "routine" | null,
  "lead_score": 1-10,
  "requires_human": boolean
}

Call flow progress: {current_state}
```

### 5.2 Function Definitions (for GPT-4o)

```
1. book_appointment(service, date, time, customer_name, customer_phone, notes)
   → Calls Calendly API → returns { success, confirmation_id, date, time }

2. check_availability(service, date)
   → Calls Calendly API → returns available time slots

3. lookup_customer(phone)
   → Calls HubSpot API → returns { exists, name, last_visit, notes }

4. create_contact(name, phone, business_name, notes)
   → Calls HubSpot API → returns contact_id

5. log_call_outcome(contact_id, outcome, recording_url, summary)
   → Creates activity record in HubSpot

6. send_sms(phone, message)
   → Calls Twilio SMS API → returns message_id

7. escalate_to_human()
   → Flags call for team, transfers to warm transfer number
```

---

## 6. Infrastructure & Deployment

### 6.1 Recommended Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Runtime** | Node.js 22+ (TypeScript) | Best ecosystem for real-time WebSocket + audio handling |
| **Framework** | Fastify + Socket.io | Fastify for HTTP (webhooks), Socket.io for WebSocket management |
| **WebSocket** | uWebSockets.js | High-performance WebSocket for Twilio Media Streams |
| **Database** | PostgreSQL + Redis | PG for CRM cache/call logs, Redis for session state + rate limiting |
| **Queue** | BullMQ (Redis-backed) | Async CRM sync, follow-ups, email/SMS |
| **Error tracking** | Sentry | Real-time error monitoring for voice calls |
| **Logging** | Axiom / DataDog | Structured logging for debugging call sessions |
| **Hosting** | Railway / Fly.io / AWS ECS | Low-latency regions near clients (us-east, us-west, eu-west) |
| **TTS cache** | Redis + disk | Cache common TTS phrases ("Thanks for calling", "Let me check") |

### 6.2 Latency Budget

| Component | Target Latency | Budget |
|---|---|---|
| Deepgram STT (streaming) | 300–500ms P50 | Under 800ms P95 |
| GPT-4o inference | 500–800ms P50 | Under 1.5s P95 |
| ElevenLabs TTS (Turbo) | 200–400ms P50 | Under 600ms P95 |
| Calendly API | 200–500ms | Under 1s |
| HubSpot API | 300–800ms | Under 2s |
| Twilio Media Streams | 100–300ms | Under 500ms |
| **Total end-to-end** | **1.5–2.5s P50** | **Under 4s P95** |

Note: Human conversation has ~200ms natural pause between turns. We can mask API latency by:
- Starting TTS before the LLM response is fully complete (streaming)
- Pre-warming connections to all APIs
- TTS caching for common phrases
- Early interruption detection (caller starts speaking → stop TTS immediately)

---

## 7. Pricing Model for Our Stack

### Cost per Call (5-minute call estimate)

| Component | Cost |
|---|---|
| Twilio inbound (5 min @ $0.014/min) | $0.070 |
| Deepgram STT (5 min @ $0.0059/min) | $0.030 |
| GPT-4o (avg 10 turns × ~1000 tokens) | $0.012 |
| ElevenLabs TTS (5 min @ $0.50/1M chars ≈ 7500 chars) | $0.004 |
| Calendly API | $0 (on their subscription) |
| HubSpot API | $0 (on their subscription) |
| Twilio SMS (1 message) | $0.008 |
| Infrastructure overhead | ~$0.005 |
| **Total per 5-min call** | **~$0.13** |

At 500 calls/month/client: ~$65/call cost → Monthly retainer of $500–$2,500 = **75–97% gross margin**. Excellent unit economics.

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| **LLM hallucination** (promises wrong pricing, wrong dates) | High — damages client trust | System prompt guardrails, response validation, human review of sensitive actions |
| **STT errors** (mishears names, medications, addresses) | Medium | Request caller to spell, confirm back, fallback "Let me transfer you" |
| **TTS robotic at scale** | Low | ElevenLabs Turbo is excellent; voice cloning for consistency |
| **API outages** (Twilio, OpenAI down) | High | Queue calls, fallback voicemail, SMS "We'll call you back" |
| **Caller frustration** (AI can't answer complex question) | High | Quick escalation to human — detect frustration in caller's tone |
| **Regulatory** (TCPA, HIPAA for dental/medical) | High — fines | Consent recording, HIPAA-compliant data handling, encryption at rest + in transit |

---

## 9. Prototyping Roadmap

### Phase 1: Conversation Engine (this sprint)
- [ ] WebSocket server that accepts Twilio Media Streams
- [ ] Deepgram STT integration (streaming)
- [ ] GPT-4o conversation agent with system prompt
- [ ] ElevenLabs TTS integration
- [ ] End-to-end voice call loop (call → speak → listen → respond)
- [ ] Basic state machine (greeting → qualify)

### Phase 2: Booking (next sprint)
- [ ] Calendly API integration
- [ ] Function calling for `check_availability`, `book_appointment`
- [ ] Appointment confirmation in call flow

### Phase 3: CRM Sync
- [ ] HubSpot integration (create contact, log call, create deal)
- [ ] CRM abstraction layer

### Phase 4: Polish & Scale
- [ ] SMS follow-ups via Twilio
- [ ] Client dashboard
- [ ] Multi-client support (business per phone number)
- [ ] Analytics and reporting

---

## 10. Conclusion & Recommendations

| Decision | Recommendation |
|---|---|
| **Telephony** | **Twilio** (own our stack, lowest cost at scale) |
| **STT** | **Deepgram Nova-2** (streaming, fastest, best accuracy) |
| **LLM** | **OpenAI GPT-4o** (best dialogue + function calling) |
| **TTS** | **ElevenLabs Turbo** (most natural, fast) |
| **Calendar** | **Calendly API** (SMB-friendly, feature-rich) |
| **CRM** | **HubSpot** (primary), GoHighLevel (v2) |
| **Language** | **Node.js + TypeScript** (best ecosystem for our stack) |

**Build, don't buy the all-in-one platforms.** Vapi/Retell/Bland are fine for a quick demo but they take 30–50% margin, lock you into their stack, and don't give you the customisation depth needed to differentiate across dental, med spa, HVAC, and law verticals. The assembled stack gives Auria control, margin, and defensibility.
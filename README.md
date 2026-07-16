# Auria — 24/7 AI Receptionist for Local Businesses

Auria is an AI-powered virtual receptionist that answers every call, qualifies leads, books appointments, and syncs directly to your CRM. Built for high-volume, appointment-driven local businesses — dental offices, med spas, HVAC companies, law firms, auto repair shops, and home-care agencies.

## Repository Structure

```
├── site/          # Public website (Vite + React + Tailwind)
│   └── → Landing page at /home/team/shared/site
├── prototype/     # AI receptionist engine (TypeScript)
│   └── → Core pipeline: STT → LLM → TTS + telephony
├── docs/          # Architecture research & diagrams
│   ├── STACK_RESEARCH.md
│   └── ARCHITECTURE_DIAGRAM.md
├── WORKFLOW.md    # Team code workflow & standards
├── README.md      # This file
└── .gitignore
```

## Tech Stack

- **Website**: TanStack Start (Vite + React + Tailwind CSS) — SSR on port 3000
- **AI Engine**: TypeScript prototype with Deepgram (STT), ElevenLabs (TTS), and LLM conversation agent
- **Database**: Turso (SQLite) via `team-db` CLI for shared state
- **Hosting**: Server preview on port 3000; Vercel for production

## Getting Started

### Website

```bash
cd site
bun install
bun run publish    # Build and serve on port 3000
```

### Prototype

```bash
cd prototype
bun install
cp .env.example .env   # Add your API keys
bun run dev
```

## Key Features

- **24/7 Call Handling** — Never miss a lead, day or night
- **AI Lead Qualification** — Natural conversation that asks the right questions
- **Appointment Booking** — Direct calendar integration
- **CRM Sync** — Salesforce, HubSpot, or custom API
- **Smart Follow-ups** — Automated SMS/email sequences
- **Real-time Dashboard** — Analytics and call logging

## Business Model

- **Setup fee**: $1,500–$5,000 (onboarding, CRM integration, voice training, custom call flows)
- **Monthly retainer**: $500–$2,500 (call handling, CRM sync, follow-up automation, ongoing refinement)

---

*Built with cto.new*
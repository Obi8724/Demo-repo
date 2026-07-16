# Auria — Architecture Diagram
A Mermaid flowchart of the AI receptionist call flow.

```mermaid
flowchart TB
    subgraph "📞 Telephony Layer"
        A[Inbound Call] --> B[Twilio SIP Trunk]
        B --> C[Twilio Media Streams<br/>WebSocket - µ-law PCM]
    end

    subgraph "🧠 Orchestration Layer (Node.js)"
        O[Orchestration Server<br/>Fastify + uWebSockets.js]
        O --> SM[Session Manager<br/>Call Context]
        O --> ASM[Audio Stream Manager<br/>Buffering & VAD]
        O --> CSM[Conversation State Machine<br/>GREETING→QUALIFY→BOOK→DONE]
    end

    subgraph "🎤 AI Components"
        STT[Deepgram Nova-2<br/>Streaming STT]
        LLM[OpenAI GPT-4o<br/>Function Calling]
        TTS[ElevenLabs Turbo<br/>Streaming TTS]
    end

    subgraph "🔧 Function Router"
        FR[Function Router]
        FR -->|check_availability| CAL[Calendly API]
        FR -->|book_appointment| CAL
        FR -->|lookup_customer| CRM[HubSpot CRM]
        FR -->|create_contact| CRM
        FR -->|log_call| CRM
        FR -->|send_sms| SMS[Twilio SMS]
    end

    subgraph "🗄️ Data Layer"
        DB[(PostgreSQL<br/>Call Logs)]
        RD[(Redis<br/>Session State)]
        Q[BullMQ<br/>Async Queue]
    end

    subgraph "📊 Client Dashboard"
        DW[Web Dashboard<br/>React + Tailwind]
        DW -->|Call Logs| DB
        DW -->|Settings| SM
    end

    %% Data Flow
    C -->|Audio Stream| O
    O -->|Stream Audio| STT
    STT -->|Transcript| O
    O -->|Transcript + Context| LLM
    LLM -->|Response + Function Call| O
    O -->|Response Text| TTS
    TTS -->|Audio Stream| O
    O -->|Audio Out| C
    C -->|Audio| A

    %% Function Calls
    O -->|Call Intent| FR
    FR -->|Async| Q

    %% Styling
    classDef telephony fill:#e1f5fe,stroke:#0288d1
    classDef orchestration fill:#f3e5f5,stroke:#7b1fa2
    classDef ai fill:#e8f5e9,stroke:#388e3c
    classDef functions fill:#fff3e0,stroke:#f57c00
    classDef data fill:#fce4ec,stroke:#c62828
    classDef dashboard fill:#e0f7fa,stroke:#00838f

    class A,B,C telephony
    class O,SM,ASM,CSM orchestration
    class STT,LLM,TTS ai
    class FR,CAL,CRM,SMS functions
    class DB,RD,Q data
    class DW dashboard
```

## State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> GREETING: Call Incoming
    GREETING --> QUALIFYING: Caller responds
    QUALIFYING --> CHECKING_AVAILABILITY: Service identified
    CHECKING_AVAILABILITY --> BOOKING: Slots available
    CHECKING_AVAILABILITY --> ALTERNATIVES: No slots
    ALTERNATIVES --> BOOKING: Alternative chosen
    BOOKING --> CRM_SYNC: Appointment confirmed
    CRM_SYNC --> FOLLOW_UP: Data synced
    FOLLOW_UP --> COMPLETED: Follow-ups scheduled
    COMPLETED --> [*]: Call ended

    QUALIFYING --> ESCALATION: Angry / Complex / Emergency
    ESCALATION --> COMPLETED: Transferred to human

    QUALIFYING --> FOLLOW_UP: Not interested / Wrong number
    FOLLOW_UP --> COMPLETED: Polite hang-up
```

## Latency Budget

```mermaid
gantt
    title Per-Turn Latency Budget (target: < 2s total)
    dateFormat  X
    axisFormat %s

    section Audio In
    Twilio Transport      : 0, 200
    Deepgram STT          : 200, 500

    section Processing
    GPT-4o Inference      : 500, 1200

    section Audio Out
    ElevenLabs TTS        : 1200, 1500
    Twilio Transport      : 1500, 1700

    section Buffer
    Playback Start        : 1700, 2000
```
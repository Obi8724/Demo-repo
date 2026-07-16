// ─── Type Definitions ────────────────────────────────────────────────
// Shared types across the Auria conversation engine prototype.

/** Current state in the call flow state machine */
export type CallState =
  | "GREETING"
  | "QUALIFYING"
  | "CHECKING_AVAILABILITY"
  | "ALTERNATIVES"
  | "BOOKING"
  | "CRM_SYNC"
  | "FOLLOW_UP"
  | "ESCALATION"
  | "COMPLETED";

export type Urgency = "emergency" | "soon" | "routine" | "unknown";

/** Structured data extracted by the LLM via function calling */
export interface LeadData {
  lead_name: string | null;
  lead_phone: string | null;
  service_interest: string | null;
  is_new_customer: boolean | null;
  preferred_date: string | null;
  preferred_time: string | null;
  urgency: Urgency;
  lead_score: number; // 1–10
  requires_human: boolean;
  notes: string;
}

/** A single turn in the conversation (for logging) */
export interface ConversationTurn {
  role: "assistant" | "user" | "system";
  content: string;
  timestamp: string;
}

/** Full session context for one call */
export interface CallSession {
  id: string;
  business_name: string;
  caller_phone: string;
  caller_name: string | null;
  state: CallState;
  lead_data: Partial<LeadData>;
  conversation_history: ConversationTurn[];
  started_at: string;
  ended_at: string | null;
  recording_url: string | null;
  booking_id: string | null;
  contact_id: string | null;
}

/** Function definitions the LLM can call */
export type ToolCallName =
  | "book_appointment"
  | "check_availability"
  | "lookup_customer"
  | "create_contact"
  | "log_call_outcome"
  | "send_sms"
  | "escalate_to_human";
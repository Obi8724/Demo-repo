// ─── Call Session & State Machine ────────────────────────────────────
import { randomUUID } from "node:crypto";
import type { CallSession, CallState, ConversationTurn, LeadData } from "./types.ts";

/** Create a new call session */
export function createSession(businessName: string, callerPhone: string): CallSession {
  return {
    id: randomUUID(),
    business_name: businessName,
    caller_phone: callerPhone,
    caller_name: null,
    state: "GREETING",
    lead_data: {},
    conversation_history: [
      {
        role: "system",
        content: `Call started at ${new Date().toISOString()}`,
        timestamp: new Date().toISOString(),
      },
    ],
    started_at: new Date().toISOString(),
    ended_at: null,
    recording_url: null,
    booking_id: null,
    contact_id: null,
  };
}

/** Add a turn to the conversation history */
export function addTurn(
  session: CallSession,
  role: "assistant" | "user" | "system",
  content: string,
): void {
  session.conversation_history.push({
    role,
    content,
    timestamp: new Date().toISOString(),
  });
}

/** Transition the state machine */
export function transitionState(
  session: CallSession,
  newState: CallState,
): CallState {
  const validTransitions: Record<CallState, CallState[]> = {
    GREETING: ["QUALIFYING", "COMPLETED"],
    QUALIFYING: ["CHECKING_AVAILABILITY", "ALTERNATIVES", "BOOKING", "ESCALATION", "FOLLOW_UP", "COMPLETED"],
    CHECKING_AVAILABILITY: ["BOOKING", "ALTERNATIVES", "COMPLETED"],
    ALTERNATIVES: ["BOOKING", "COMPLETED"],
    BOOKING: ["CRM_SYNC", "COMPLETED", "ESCALATION"],
    CRM_SYNC: ["FOLLOW_UP", "COMPLETED"],
    FOLLOW_UP: ["COMPLETED"],
    ESCALATION: ["COMPLETED"],
    COMPLETED: [],
  };

  const allowed = validTransitions[session.state];
  if (!allowed) {
    console.warn(`⚠️  No transitions defined from state "${session.state}"`);
    return session.state;
  }
  if (!allowed.includes(newState)) {
    console.warn(
      `⚠️  Invalid transition: "${session.state}" → "${newState}". Allowed: [${allowed.join(", ")}]`,
    );
    return session.state;
  }

  const prev = session.state;
  session.state = newState;
  addTurn(session, "system", `State transition: ${prev} → ${newState}`);
  console.log(`🔄 State: ${prev} → ${newState}`);
  return newState;
}

/** Update lead data with partial data from LLM */
export function updateLeadData(
  session: CallSession,
  data: Partial<LeadData>,
): void {
  session.lead_data = { ...session.lead_data, ...data };
}

/** End the session */
export function completeSession(session: CallSession): void {
  session.ended_at = new Date().toISOString();
  session.state = "COMPLETED";
  addTurn(session, "system", `Call completed at ${session.ended_at}`);
}

/** Session store (in-memory for prototype) */
export const sessionStore = new Map<string, CallSession>();

export function getSession(id: string): CallSession | undefined {
  return sessionStore.get(id);
}

export function saveSession(session: CallSession): void {
  sessionStore.set(session.id, session);
}

/** Get the greeting message based on business name */
export function getGreeting(businessName: string): string {
  return `Hi, thank you for calling ${businessName}! This is Auria, your virtual receptionist. How can I help you today?`;
}

/** Get the closing message */
export function getClosing(): string {
  return "Thank you for calling! Have a great day. Goodbye!";
}

/** Determine the next prompt based on state */
export function getStatePrompt(session: CallSession): string | null {
  switch (session.state) {
    case "GREETING":
      return getGreeting(session.business_name);
    case "QUALIFYING":
      return null; // LLM drives the conversation
    case "CHECKING_AVAILABILITY":
      return "Let me check our availability for you. One moment please...";
    case "BOOKING":
      return "Great, let me book that appointment for you!";
    case "COMPLETED":
      return getClosing();
    default:
      return null;
  }
}
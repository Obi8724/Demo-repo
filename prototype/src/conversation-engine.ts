// ─── Conversation Engine ─────────────────────────────────────────────
// The core AI conversation engine: receives text input (from STT),
// processes it through GPT-4o with function calling, and returns
// a response (to be sent to TTS).

import { loadConfig, hasFullStack } from "./config.ts";
import {
  addTurn,
  transitionState,
  updateLeadData,
  completeSession,
  getStatePrompt,
} from "./call-session.ts";
import { routeFunctionCall } from "./function-router.ts";
import { buildSystemPrompt } from "./prompts/base.ts";
import type { CallSession, CallState } from "./types.ts";

/** Tool definitions for GPT-4o function calling */
const TOOLS = [
  {
    type: "function",
    function: {
      name: "book_appointment",
      description: "Book an appointment for the customer using Calendly",
      parameters: {
        type: "object",
        properties: {
          service: { type: "string", description: "The service or appointment type" },
          date: { type: "string", description: "Date (YYYY-MM-DD)" },
          time: { type: "string", description: "Time (HH:MM)" },
          customer_name: { type: "string", description: "Customer's full name" },
          customer_phone: { type: "string", description: "Customer's phone number" },
          notes: { type: "string", description: "Optional notes" },
        },
        required: ["service", "date", "time", "customer_name", "customer_phone"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "check_availability",
      description: "Check available appointment slots for a service on a given date",
      parameters: {
        type: "object",
        properties: {
          service: { type: "string", description: "The service requested" },
          date: { type: "string", description: "Date (YYYY-MM-DD)" },
        },
        required: ["service", "date"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "lookup_customer",
      description: "Look up an existing customer in the CRM by phone number",
      parameters: {
        type: "object",
        properties: {
          phone: { type: "string", description: "Customer phone number" },
        },
        required: ["phone"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_contact",
      description: "Create a new contact in the CRM",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Contact's full name" },
          phone: { type: "string", description: "Contact's phone number" },
          notes: { type: "string", description: "Notes about the contact" },
        },
        required: ["name", "phone"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "log_call_outcome",
      description: "Log the outcome of a call in the CRM",
      parameters: {
        type: "object",
        properties: {
          contact_id: { type: "string", description: "CRM contact ID" },
          outcome: { type: "string", description: "Outcome: booked, missed, escalated, etc." },
          summary: { type: "string", description: "Short summary of the call" },
          recording_url: { type: "string", description: "URL to call recording" },
        },
        required: ["contact_id", "outcome", "summary"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "send_sms",
      description: "Send an SMS message to a phone number",
      parameters: {
        type: "object",
        properties: {
          phone: { type: "string", description: "Recipient phone number" },
          message: { type: "string", description: "Message content" },
        },
        required: ["phone", "message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "escalate_to_human",
      description: "Escalate the call to a human team member",
      parameters: {
        type: "object",
        properties: {
          reason: { type: "string", description: "Why this call needs a human" },
        },
        required: ["reason"],
      },
    },
  },
];

/** Extract JSON lead data from assistant response text if present */
function extractLeadData(text: string): Record<string, unknown> | null {
  // Try to find JSON-like blocks in the response
  const jsonMatch = text.match(/\{[\s\S]*"lead_[a-z_]+"[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return null;
    }
  }
  return null;
}

/** Process a single user message through the conversation engine */
export async function processMessage(
  session: CallSession,
  userMessage: string,
): Promise<{
  response: string;
  functionCalls: Array<{ name: string; result: unknown }>;
}> {
  const config = loadConfig();
  addTurn(session, "user", userMessage);

  // Build the system prompt with current state
  const systemPrompt = buildSystemPrompt({
    businessName: session.business_name,
    businessHours: process.env.BUSINESS_HOURS || "Mon-Fri 8am-5pm",
    services: process.env.BUSINESS_SERVICES?.split(",") || ["general services"],
    businessType: "local business",
    location: process.env.BUSINESS_LOCATION || "our area",
    vertical: process.env.BUSINESS_VERTICAL || "general",
  }).replace("{current_state}", session.state);

  // Build message array for GPT-4o
  const messages: Array<{ role: string; content: string }> = [
    { role: "system", content: systemPrompt },
    ...session.conversation_history
      .filter((t) => t.role !== "system" || t === session.conversation_history[0])
      .map((t) => ({
        role: t.role === "system" ? "system" : t.role,
        content: t.content,
      })),
  ];

  const functionCalls: Array<{ name: string; result: unknown }> = [];
  let assistantResponse = "";

  try {
    if (!hasFullStack() || !config.OPENAI_API_KEY) {
      // ─── Mock mode: rule-based response ──────────────────────────
      assistantResponse = generateMockResponse(session, userMessage);

      // Check for lead data extraction in user message
      const leadData = extractLeadData(userMessage);
      if (leadData) {
        updateLeadData(session, leadData as any);
      }

      // Auto-transition based on content
      autoTransition(session, userMessage);
    } else {
      // ─── Real GPT-4o mode ────────────────────────────────────────
      // In production, we'd call OpenAI here
      const { default: OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: messages as any,
        tools: TOOLS as any,
        tool_choice: "auto",
        temperature: 0.7,
        max_tokens: 250,
      });

      const choice = response.choices[0]?.message;
      if (!choice) {
        throw new Error("No response from GPT-4o");
      }

      assistantResponse = choice.content || "";

      // Process tool calls
      if (choice.tool_calls) {
        for (const toolCall of choice.tool_calls) {
          if (toolCall.type === "function") {
            const args = JSON.parse(toolCall.function.arguments);
            console.log(`🔧 [Tool] ${toolCall.function.name}:`, args);

            const result = await routeFunctionCall(toolCall.function.name, session, args);
            functionCalls.push({ name: toolCall.function.name, result: result.data || result });

            // Auto-transition based on tool called
            switch (toolCall.function.name) {
              case "book_appointment":
                transitionState(session, "CRM_SYNC");
                break;
              case "check_availability":
                transitionState(session, "BOOKING");
                break;
              case "escalate_to_human":
                transitionState(session, "ESCALATION");
                break;
            }
          }
        }
      }
    }
  } catch (error) {
    console.error("❌ Conversation engine error:", error);
    assistantResponse =
      "I apologize, but I'm having trouble processing that. Let me transfer you to a team member.";
    transitionState(session, "ESCALATION");
  }

  addTurn(session, "assistant", assistantResponse);
  return { response: assistantResponse, functionCalls };
}

/** Mock response generator for prototype/testing */
function generateMockResponse(session: CallSession, userMessage: string): string {
  const msg = userMessage.toLowerCase();

  switch (session.state) {
    case "GREETING": {
      transitionState(session, "QUALIFYING");
      return "Great, I'd be happy to help! First, is this your first time visiting us, or have you been here before?";
    }
    case "QUALIFYING": {
      if (msg.includes("first time") || msg.includes("new")) {
        updateLeadData(session, { is_new_customer: true });
        return "Welcome! We're excited to have you. What service are you looking for today?";
      }
      if (msg.includes("appointment") || msg.includes("booking") || msg.includes("schedule") || msg.includes("visit") || msg.includes("checkup")) {
        updateLeadData(session, { service_interest: userMessage });
        transitionState(session, "CHECKING_AVAILABILITY");
        return "Let me check our availability for you! What day works best for you?";
      }
      if (msg.includes("emergency") || msg.includes("urgent") || msg.includes("pain")) {
        updateLeadData(session, { urgency: "emergency" });
        return "I understand this is urgent. Let me get some information and connect you with someone who can help right away. What's your name?";
      }
      if (msg.includes("price") || msg.includes("cost") || msg.includes("how much")) {
        return "I'd be happy to have a team member discuss pricing with you in detail. Would you like me to book a consultation or have someone call you back?";
      }
      if (msg.includes("human") || msg.includes("person") || msg.includes("real")) {
        transitionState(session, "ESCALATION");
        return "Of course! Let me transfer you to a team member right away.";
      }
      // Default: keep qualifying
      return "Thanks! And what's your name so I can look up your information?";
    }
    case "CHECKING_AVAILABILITY": {
      if (msg.includes("monday") || msg.includes("tuesday") || msg.includes("wednesday") ||
          msg.includes("thursday") || msg.includes("friday") || msg.includes("today") ||
          msg.includes("tomorrow") || msg.includes("morning") || msg.includes("afternoon")) {
        transitionState(session, "BOOKING");
        return "Great, we have availability! I can see slots at 9:00 AM, 10:00 AM, or 2:00 PM on that day. Which works best for you?";
      }
      return "What day were you thinking of coming in? We're open Monday through Friday, 8 AM to 5 PM.";
    }
    case "BOOKING": {
      transitionState(session, "CRM_SYNC");
      session.booking_id = `mock-booking-${Date.now()}`;
      return "Perfect! I've booked your appointment. You'll receive a confirmation text shortly. Is there anything else I can help you with?";
    }
    case "CRM_SYNC": {
      transitionState(session, "COMPLETED");
      return "Thank you for calling! We look forward to seeing you. Have a great day!";
    }
    default:
      return "Is there anything else I can help you with?";
  }
}

/** Auto-transition state based on user input (mock mode) */
function autoTransition(session: CallSession, message: string): void {
  const msg = message.toLowerCase();

  if (session.state === "QUALIFYING" && (msg.includes("book") || msg.includes("appointment") || msg.includes("schedule"))) {
    transitionState(session, "CHECKING_AVAILABILITY");
  }
  if (session.state === "QUALIFYING" && (msg.includes("no thanks") || msg.includes("bye") || msg.includes("call back"))) {
    transitionState(session, "FOLLOW_UP");
  }
  if (session.state === "BOOKING" && (msg.includes("yes") || msg.includes("perfect") || msg.includes("thanks"))) {
    transitionState(session, "CRM_SYNC");
  }
}

/** Say the greeting and start the conversation */
export async function handleGreeting(session: CallSession): Promise<string> {
  const greeting = getStatePrompt(session);
  if (greeting) {
    addTurn(session, "assistant", greeting);
  }
  return greeting || "";
}
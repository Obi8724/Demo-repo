// ─── Function Router ─────────────────────────────────────────────────
// Routes LLM function calls to external API integrations.
// In prototype mode, these are mock implementations that log actions.

import type { CallSession } from "./types.ts";

export interface FunctionResult {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
}

/** Book an appointment via Calendly */
export async function bookAppointment(
  session: CallSession,
  args: {
    service: string;
    date: string;
    time: string;
    customer_name: string;
    customer_phone: string;
    notes?: string;
  },
): Promise<FunctionResult> {
  console.log(`📅 [BOOK] ${args.service} for ${args.customer_name} on ${args.date} at ${args.time}`);

  // Mock: In production, call Calendly API
  // const cal = new CalendlyClient(process.env.CALENDLY_API_KEY);
  // const event = await cal.createScheduledEvent({ ... });

  session.booking_id = `mock-booking-${Date.now()}`;
  session.caller_name = args.customer_name;

  return {
    success: true,
    data: {
      booking_id: session.booking_id,
      date: args.date,
      time: args.time,
      service: args.service,
      confirmation_message: `Confirmed: ${args.service} on ${args.date} at ${args.time} for ${args.customer_name}.`,
    },
  };
}

/** Check availability via Calendly */
export async function checkAvailability(
  _session: CallSession,
  args: { service: string; date: string },
): Promise<FunctionResult> {
  console.log(`📋 [AVAIL] Checking ${args.service} on ${args.date}`);

  // Mock: Return some available slots
  return {
    success: true,
    data: {
      available: true,
      slots: [
        `${args.date}T09:00:00`,
        `${args.date}T10:00:00`,
        `${args.date}T11:00:00`,
        `${args.date}T14:00:00`,
      ],
      message: "We have availability on that date. Available slots: 9:00 AM, 10:00 AM, 11:00 AM, 2:00 PM.",
    },
  };
}

/** Lookup customer in CRM */
export async function lookupCustomer(
  _session: CallSession,
  args: { phone: string },
): Promise<FunctionResult> {
  console.log(`🔍 [LOOKUP] Searching for ${args.phone}`);

  // Mock: Return "not found" for new customers
  return {
    success: true,
    data: {
      exists: false,
      message: "No existing customer found with this phone number.",
    },
  };
}

/** Create contact in CRM */
export async function createContact(
  session: CallSession,
  args: { name: string; phone: string; notes?: string },
): Promise<FunctionResult> {
  console.log(`👤 [CREATE] Contact: ${args.name} (${args.phone})`);

  session.contact_id = `mock-contact-${Date.now()}`;

  // Mock: In production, call HubSpot API
  // const hubspot = new HubSpotClient(process.env.HUBSPOT_API_KEY);
  // const contact = await hubspot.crm.contacts.basicApi.create({ ... });

  return {
    success: true,
    data: {
      contact_id: session.contact_id,
      message: `Contact created for ${args.name}.`,
    },
  };
}

/** Log call outcome to CRM */
export async function logCallOutcome(
  _session: CallSession,
  args: { contact_id: string; outcome: string; summary: string; recording_url?: string },
): Promise<FunctionResult> {
  console.log(`📝 [LOG] Call outcome for ${args.contact_id}: ${args.outcome}`);

  return {
    success: true,
    data: {
      message: "Call logged successfully.",
    },
  };
}

/** Send SMS via Twilio */
export async function sendSMS(
  _session: CallSession,
  args: { phone: string; message: string },
): Promise<FunctionResult> {
  console.log(`📱 [SMS] To ${args.phone}: "${args.message}"`);

  // Mock: In production, call Twilio SMS API
  // const twilio = require('twilio')(TWILIO_SID, TWILIO_TOKEN);
  // await twilio.messages.create({ ... });

  return {
    success: true,
    data: {
      message_id: `mock-sms-${Date.now()}`,
      message: "SMS sent successfully.",
    },
  };
}

/** Escalate to human agent */
export async function escalateToHuman(
  session: CallSession,
  args: { reason: string },
): Promise<FunctionResult> {
  console.log(`🚨 [ESCALATE] Reason: ${args.reason}`);

  return {
    success: true,
    data: {
      transfer_number: "+15551234567", // Mock transfer number
      message: "Let me transfer you to a team member who can help with that.",
    },
  };
}

/** Route a function call to the right handler */
export async function routeFunctionCall(
  name: string,
  session: CallSession,
  args: Record<string, unknown>,
): Promise<FunctionResult> {
  switch (name) {
    case "book_appointment":
      return bookAppointment(session, args as any);
    case "check_availability":
      return checkAvailability(session, args as any);
    case "lookup_customer":
      return lookupCustomer(session, args as any);
    case "create_contact":
      return createContact(session, args as any);
    case "log_call_outcome":
      return logCallOutcome(session, args as any);
    case "send_sms":
      return sendSMS(session, args as any);
    case "escalate_to_human":
      return escalateToHuman(session, args as any);
    default:
      return {
        success: false,
        error: `Unknown function: ${name}`,
      };
  }
}
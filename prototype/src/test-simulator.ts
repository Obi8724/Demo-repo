// ─── Auria Interactive Call Simulator ─────────────────────────────────
// Simulates a complete phone call without requiring Twilio, Deepgram, or ElevenLabs.
// Run with: bun test
// Type what the caller says, see how the AI receptionist responds.

import { createSession, getSession, saveSession, completeSession, getStatePrompt } from "./call-session.ts";
import { handleGreeting, processMessage } from "./conversation-engine.ts";
import { loadConfig } from "./config.ts";

const config = loadConfig();

// ─── Colours for terminal output ──────────────────────────────────
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  red: "\x1b[31m",
};

function printHeader(): void {
  console.clear();
  console.log(`
${colors.bright}${colors.cyan}╔══════════════════════════════════════════════════════╗
║          AURIA AI RECEPTIONIST SIMULATOR          ║
╠══════════════════════════════════════════════════════╣
║  Type what the caller says.                        ║
║  Commands: /quit, /state, /history, /help          ║
║  Mode: ${config.OPENAI_API_KEY ? "GPT-4o 🧠" : "Mock ⚡"}${colors.cyan}
╚══════════════════════════════════════════════════════╝${colors.reset}
`);
}

function printAria(text: string): void {
  console.log(`\n${colors.green}${colors.bright}Auria:${colors.reset} ${text}\n`);
}

function printCaller(): void {
  process.stdout.write(`${colors.blue}${colors.bright}Caller:${colors.reset} `);
}

function printState(session: any): void {
  console.log(`${colors.dim}State: ${session.state} | Lead: ${JSON.stringify(session.lead_data)}${colors.reset}`);
}

function printHistory(session: any): void {
  console.log(`\n${colors.yellow}── Conversation History ──${colors.reset}`);
  for (const turn of session.conversation_history) {
    if (turn.role === "assistant") {
      console.log(`${colors.green}Auria:${colors.reset} ${turn.content}`);
    } else if (turn.role === "user") {
      console.log(`${colors.blue}Caller:${colors.reset} ${turn.content}`);
    }
  }
  console.log(`${colors.yellow}─────────────────────────${colors.reset}\n`);
}

function printHelp(): void {
  console.log(`
${colors.bright}Commands:${colors.reset}
  ${colors.cyan}/quit${colors.reset}     — Exit the simulator
  ${colors.cyan}/state${colors.reset}    — Show current call state
  ${colors.cyan}/history${colors.reset}  — Show conversation history
  ${colors.cyan}/help${colors.reset}     — Show this help
  ${colors.cyan}/reset${colors.reset}    — Start a new call
  ${colors.cyan}/scenarios${colors.reset} — Show available test scenarios
`);
}

function printScenarios(): void {
  console.log(`
${colors.bright}Test Scenarios:${colors.reset}
  ${colors.cyan}1. New patient booking${colors.reset}
     "Hi, I'm a new patient and I'd like to schedule a checkup"

  ${colors.cyan}2. Existing customer${colors.reset}
     "Hi, I've been here before, I need to book a cleaning"

  ${colors.cyan}3. Emergency${colors.reset}
     "I have a dental emergency, I'm in a lot of pain"

  ${colors.cyan}4. Pricing inquiry${colors.reset}
     "How much does a cleaning cost?"

  ${colors.cyan}5. Wrong number${colors.reset}
     "Sorry, I think I have the wrong number"

  ${colors.cyan}6. Ask for human${colors.reset}
     "Can I speak to a real person?"
`);
}

// ─── Main Simulator Loop ─────────────────────────────────────────
async function runSimulator(): Promise<void> {
  const readline = (await import("readline")).default;
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let session = createSession(config.BUSINESS_NAME, "555-0100");
  saveSession(session);

  printHeader();
  console.log(`${colors.dim}📞 Call from 555-0100 to ${config.BUSINESS_NAME}${colors.reset}\n`);

  // Start with greeting
  const greeting = await handleGreeting(session);
  printAria(greeting);
  printState(session);

  const askQuestion = (): void => {
    printCaller();
    rl.question("", async (input) => {
      const trimmed = input.trim();

      // Handle commands
      if (trimmed === "/quit") {
        console.log(`${colors.dim}Ending call...${colors.reset}`);
        completeSession(session);
        rl.close();
        return;
      }
      if (trimmed === "/state") {
        printState(session);
        askQuestion();
        return;
      }
      if (trimmed === "/history") {
        printHistory(session);
        askQuestion();
        return;
      }
      if (trimmed === "/help") {
        printHelp();
        askQuestion();
        return;
      }
      if (trimmed === "/reset") {
        session = createSession(config.BUSINESS_NAME, "555-0100");
        saveSession(session);
        const newGreeting = await handleGreeting(session);
        printAria(newGreeting);
        printState(session);
        askQuestion();
        return;
      }
      if (trimmed === "/scenarios") {
        printScenarios();
        askQuestion();
        return;
      }

      // Process the message
      try {
        const result = await processMessage(session, trimmed);

        // Show function calls if any
        if (result.functionCalls.length > 0) {
          for (const fc of result.functionCalls) {
            console.log(`${colors.magenta}🔧 [${fc.name}]${colors.reset}`, JSON.stringify(fc.result, null, 2));
          }
        }

        printAria(result.response);
        printState(session);

        // Check if call is completed
        if (session.state === "COMPLETED") {
          console.log(`${colors.dim}📞 Call ended. Type /reset to start a new call, or /quit to exit.${colors.reset}`);
        }
      } catch (error) {
        console.error(`${colors.red}Error:${colors.reset}`, error);
      }

      askQuestion();
    });
  };

  askQuestion();
}

runSimulator().catch(console.error);
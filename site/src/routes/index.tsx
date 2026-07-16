import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

// ── Server-side lead capture ──────────────────────────────────────────────
const submitLead = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { name: string; email: string; phone: string; company: string; message: string })
  .handler(async ({ data }) => {
    // In production, write this to your CRM or database
    console.log("[Lead]", JSON.stringify(data, null, 2));
    return { ok: true };
  });

export const Route = createFileRoute("/")({
  component: Home,
});

// ── Icons (inline SVG components for zero deps) ───────────────────────────

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
  </svg>
);

const BrainIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 0a3 3 0 0 0-3 3H5.25m.75 12a3 3 0 0 1-3-3v-2.25A2.25 2.25 0 0 1 5.25 9H9m0 0a3 3 0 0 0 3 3m-3-3h3a3 3 0 0 1 3 3m0 0h2.25A2.25 2.25 0 0 1 20.25 15v2.25a3 3 0 0 1-3 3m-3-3v3m0 0h3m-3 0H9" />
  </svg>
);

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
  </svg>
);

const SyncIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5 shrink-0">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const SparklesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
  </svg>
);

const StarIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5 text-amber-400">
    <path fillRule="evenodd" clipRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" />
  </svg>
);

// ── Industry cards ────────────────────────────────────────────────────────

const industries = [
  {
    name: "Dental Offices",
    desc: "Book cleanings, exams, and emergency visits — no calls missed during procedures.",
    emoji: "🦷",
    color: "bg-teal-50 border-teal-200",
  },
  {
    name: "Med Spas",
    desc: "Handle consult inquiries, booking, and rescheduling with zero hold time.",
    emoji: "✨",
    color: "bg-sky-50 border-sky-200",
  },
  {
    name: "HVAC Companies",
    desc: "Dispatch emergency repairs, schedule maintenance, and never lose a service lead.",
    emoji: "❄️",
    color: "bg-blue-50 border-blue-200",
  },
  {
    name: "Law Firms",
    desc: "Screen potential clients, book consultations, and capture case details — 24/7.",
    emoji: "⚖️",
    color: "bg-indigo-50 border-indigo-200",
  },
  {
    name: "Auto Repair Shops",
    desc: "Schedule drop-offs, estimate wait times, and handle service follow-ups automatically.",
    emoji: "🔧",
    color: "bg-cyan-50 border-cyan-200",
  },
  {
    name: "Home-Care Agencies",
    desc: "Intake new clients, schedule caregiver visits, and manage after-hours inquiries.",
    emoji: "🏡",
    color: "bg-emerald-50 border-emerald-200",
  },
  {
    name: "Veterinary Clinics",
    desc: "Book checkups and urgent visits, triage pet concerns, and manage appointment chaos.",
    emoji: "🐾",
    color: "bg-rose-50 border-rose-200",
  },
  {
    name: "Chiropractic & PT",
    desc: "Manage recurring appointments, intake forms, and insurance questions on every call.",
    emoji: "💆",
    color: "bg-violet-50 border-violet-200",
  },
];

// ── Pricing tiers ─────────────────────────────────────────────────────────

const pricingFeatures = [
  "Unlimited inbound calls",
  "AI lead qualification",
  "Appointment booking & rescheduling",
  "CRM sync (Salesforce, HubSpot, custom APIs)",
  "Smart follow-up SMS/email sequences",
  "Custom call-flow builder",
  "Voice training & custom greeting",
  "Real-time dashboard & analytics",
  "Dedicated onboarding specialist",
];

// ── Component ─────────────────────────────────────────────────────────────

function Home() {
  return (
    <div className="bg-white text-gray-900">
      {/* ── Nav ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <span className="text-2xl font-extrabold tracking-tight text-teal-600">
            Auria<span className="text-gray-400">.</span>
          </span>
          <a
            href="#get-started"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-200 transition hover:bg-teal-700 active:scale-[0.97]"
          >
            Get started
          </a>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* subtle gradient background */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-50 via-white to-sky-50" />
        <div className="pointer-events-none absolute -top-40 right-0 size-96 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 size-80 rounded-full bg-sky-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 sm:pb-32 sm:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm font-medium text-teal-700">
              <SparklesIcon />
              AI-powered reception — live now
            </div>
            <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              Never Miss a Lead Again.
              <span className="mt-2 block bg-gradient-to-r from-teal-500 to-sky-500 bg-clip-text text-transparent">
                24/7 AI Receptionist
              </span>
              <span className="text-gray-800">for Your Business.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-gray-600 sm:text-xl">
              Auria answers every call, qualifies leads, books appointments, and
              syncs directly to your CRM — so your team never misses an
              opportunity, day or night.
            </p>

            {/* CTA + trust */}
            <div className="mt-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
              <a
                href="#get-started"
                className="rounded-xl bg-teal-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-teal-200/60 transition hover:bg-teal-700 active:scale-[0.97]"
              >
                See it in action →
              </a>
              <a
                href="#how-it-works"
                className="rounded-xl border border-gray-300 bg-white px-8 py-3.5 text-base font-semibold text-gray-700 transition hover:bg-gray-50 active:scale-[0.97]"
              >
                How it works
              </a>
            </div>

            {/* Social proof */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <CheckCircleIcon />
                <span>&lt; 10&zwj;sec average answer time</span>
              </span>
              <span className="flex items-center gap-1">
                <CheckCircleIcon />
                <span>40%+ more appointments booked</span>
              </span>
              <span className="flex items-center gap-1">
                <CheckCircleIcon />
                <span>24/7 availability</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────── */}
      <section id="how-it-works" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-600">
              How it works
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Your AI receptionist in three steps
            </h2>
            <p className="mt-4 text-gray-600">
              No hardware. No software to install. Set up in days, not weeks.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {/* Step 1 */}
            <div className="relative rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition hover:shadow-md">
              <div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-teal-100 text-teal-600">
                <PhoneIcon />
              </div>
              <span className="mb-2 inline-flex size-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                1
              </span>
              <h3 className="mt-3 text-xl font-bold">Call Comes In</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">
                Your business number rings Auria instantly. The caller hears a
                warm, professional greeting — never a busy signal or voicemail
                again.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition hover:shadow-md">
              <div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                <BrainIcon />
              </div>
              <span className="mb-2 inline-flex size-7 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                2
              </span>
              <h3 className="mt-3 text-xl font-bold">AI Qualifies & Books</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">
                Our AI asks the right questions, qualifies the lead, and books
                the appointment directly into your calendar — all in a natural
                conversation.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition hover:shadow-md">
              <div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <SyncIcon />
              </div>
              <span className="mb-2 inline-flex size-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                3
              </span>
              <h3 className="mt-3 text-xl font-bold">Syncs to Your CRM</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">
                Every interaction — lead details, notes, booked appointments —
                syncs automatically to Salesforce, HubSpot, or any CRM you use.
              </p>
            </div>
          </div>

          {/* Demo CTA */}
          <div className="mt-12 text-center">
            <a
              href="#demo"
              className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-6 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-100"
            >
              Hear Auria in action <ArrowRightIcon />
            </a>
          </div>
        </div>
      </section>

      {/* ── Why Auria ────────────────────────────────────── */}
      <section className="bg-gradient-to-b from-teal-600 to-teal-800 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center text-white">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Why businesses switch to Auria
            </h2>
            <p className="mt-4 text-teal-100">
              Stop losing revenue to missed calls and slow follow-ups.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                stat: "40%+",
                label: "More appointments booked",
              },
              {
                stat: "&lt; 10s",
                label: "Average lead response time",
              },
              {
                stat: "24/7",
                label: "Round-the-clock availability",
              },
              {
                stat: "60%",
                label: "Reduction in missed calls",
              },
              {
                stat: "3×",
                label: "Faster lead follow-up",
              },
              {
                stat: "98%",
                label: "Client retention rate",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-teal-500/30 bg-white/10 p-6 text-center backdrop-blur-sm"
              >
                <div className="text-3xl font-extrabold text-white">
                  {item.stat}
                </div>
                <div className="mt-1 text-sm text-teal-200">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Target Industries ────────────────────────────── */}
      <section id="industries" className="bg-gray-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-600">
              Industries
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Built for appointment-driven businesses
            </h2>
            <p className="mt-4 text-gray-600">
              Every industry has unique call challenges. Auria handles them all.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((ind) => (
              <div
                key={ind.name}
                className={`group rounded-2xl border-2 p-6 transition hover:-translate-y-1 hover:shadow-lg ${ind.color}`}
              >
                <div className="mb-3 text-3xl">{ind.emoji}</div>
                <h3 className="text-lg font-bold text-gray-900">{ind.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {ind.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────── */}
      <section id="pricing" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-600">
              Pricing
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Predictable pricing. Real ROI.
            </h2>
            <p className="mt-4 text-gray-600">
              A one-time setup gets you running; a flat monthly fee covers every
              call, every lead, every sync.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-2xl gap-8 lg:grid-cols-2">
            {/* Setup fee */}
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="mb-4 inline-flex rounded-lg bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-600">
                One-time
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-gray-900">
                  $1,500
                </span>
                <span className="text-lg text-gray-500">– $5,000</span>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Onboarding, CRM integration, voice training & custom call flows
              </p>
              <ul className="mt-6 space-y-3 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircleIcon />
                  <span>Dedicated onboarding specialist</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon />
                  <span>CRM & calendar integration</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon />
                  <span>Custom call-flow builder</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon />
                  <span>Voice training & custom greeting</span>
                </li>
              </ul>
            </div>

            {/* Monthly */}
            <div className="relative rounded-2xl border-2 border-teal-500 bg-white p-8 shadow-lg shadow-teal-100">
              <div className="absolute -top-3 right-6 rounded-full bg-teal-600 px-3 py-1 text-xs font-semibold text-white">
                Popular
              </div>
              <div className="mb-4 inline-flex rounded-lg bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-600">
                Monthly
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-gray-900">
                  $500
                </span>
                <span className="text-lg text-gray-500">– $2,500</span>
                <span className="text-sm text-gray-400">/mo</span>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                All call handling, CRM sync, follow-up automation & refinement
              </p>
              <ul className="mt-6 space-y-3 text-sm text-gray-600">
                {pricingFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircleIcon />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-gray-500">
            All plans include a 14-day satisfaction guarantee. Cancel anytime.
          </p>
        </div>
      </section>

      {/* ── Demo / Hear it in action ─────────────────────── */}
      <section id="demo" className="bg-gray-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-600">
              Demo
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Hear Auria in action
            </h2>
            <p className="mt-4 text-gray-600">
              Listen to a real conversation between a caller and Auria. Notice
              the natural voice, intelligent qualification, and seamless booking.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Audio player placeholder — in production, embed a real audio file */}
            <div className="flex flex-col items-center justify-center bg-gradient-to-br from-teal-50 to-sky-50 p-10">
              <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-teal-100 text-teal-600 shadow-inner">
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-10">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <div className="h-2 w-full max-w-xs rounded-full bg-gray-200">
                <div className="h-2 w-3/5 rounded-full bg-teal-500" />
              </div>
              <div className="mt-3 flex w-full max-w-xs justify-between text-xs text-gray-400">
                <span>0:00</span>
                <span>1:24</span>
              </div>
              <p className="mt-6 text-sm text-gray-500">
                Sample call: Dental patient booking a cleaning appointment
              </p>
            </div>
          </div>

          <div className="mx-auto mt-8 max-w-2xl text-center">
            <a
              href="#get-started"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-200/60 transition hover:bg-teal-700 active:scale-[0.97]"
            >
              Get your custom demo <ArrowRightIcon />
            </a>
          </div>
        </div>
      </section>

      {/* ── Social Proof / Testimonials ──────────────────── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Trusted by businesses like yours
            </h2>
          </div>

          <div className="mx-auto mt-14 grid max-w-4xl gap-8 md:grid-cols-2">
            {[
              {
                quote:
                  "Auria handles 60% of our inbound calls overnight. We've booked 45% more new patient appointments since switching. It's like hiring a full-time receptionist for a fraction of the cost.",
                name: "Dr. Sarah Chen",
                title: "Owner, BrightSmile Dental",
                stars: 5,
              },
              {
                quote:
                  "Our HVAC team used to lose emergency calls after hours. Now Auria dispatches them instantly. Revenue is up 30% and our customers love the fast response.",
                name: "Mike Torres",
                title: "Operations Director, CoolBreeze HVAC",
                stars: 5,
              },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <StarIcon key={i} />
                  ))}
                </div>
                <p className="mt-4 text-gray-700 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 border-t border-gray-100 pt-4">
                  <div className="font-semibold text-gray-900">{t.name}</div>
                  <div className="text-sm text-gray-500">{t.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Lead Capture Form ────────────────────────────── */}
      <section id="get-started" className="bg-gradient-to-br from-teal-600 to-teal-800 py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mx-auto max-w-xl text-center text-white">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to never miss a lead again?
            </h2>
            <p className="mt-4 text-teal-100">
              Fill out the form below and our team will reach out within 24
              hours with a personalized demo.
            </p>
          </div>

          <form
            method="POST"
            action="/api/lead"
            className="mx-auto mt-12 max-w-lg rounded-2xl bg-white p-8 shadow-xl"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = Object.fromEntries(new FormData(form));
              await submitLead({
                data: data as { name: string; email: string; phone: string; company: string; message: string },
              });
              form.innerHTML =
                '<div class="flex flex-col items-center gap-4 py-12"><div class="flex size-16 items-center justify-center rounded-full bg-teal-100 text-teal-600"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="size-8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg></div><h3 class="text-xl font-bold text-gray-900">Thanks, we&rsquo;ll be in touch!</h3><p class="text-sm text-gray-500">Your demo is being prepared.</p></div>';
            }}
          >
            <div className="grid gap-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Full name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Jane Smith"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Email address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="jane@example.com"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Phone number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </div>
              <div>
                <label
                  htmlFor="company"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Business name *
                </label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  required
                  placeholder="BrightSmile Dental"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </div>
              <div>
                <label
                  htmlFor="message"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Tell us about your business
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  placeholder="How many calls do you get daily? What CRM do you use?"
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-teal-700 active:scale-[0.97]"
              >
                Book my demo →
              </button>
              <p className="text-center text-xs text-gray-400">
                No spam. We&rsquo;ll respond within 24 hours.
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="border-t border-gray-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="text-center md:text-left">
              <span className="text-xl font-extrabold tracking-tight text-teal-600">
                Auria<span className="text-gray-300">.</span>
              </span>
              <p className="mt-1 text-sm text-gray-400">
                24/7 AI receptionist for local businesses.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-gray-500">
              <a href="#how-it-works" className="hover:text-teal-600">
                How it works
              </a>
              <a href="#industries" className="hover:text-teal-600">
                Industries
              </a>
              <a href="#pricing" className="hover:text-teal-600">
                Pricing
              </a>
              <a href="#demo" className="hover:text-teal-600">
                Demo
              </a>
              <a href="#get-started" className="hover:text-teal-600">
                Contact
              </a>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Auria. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
import Link from "next/link";
import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";

const stats = [
  { value: "12+", label: "AI workflows live", hint: "Recommend · Match · Support" },
  { value: "4", label: "Operator roles", hint: "Customer · Owner · Rider · Admin" },
  { value: "OTP", label: "Handover gate", hint: "Rider ↔ Customer verified" },
  { value: "GPS", label: "Telemetry lane", hint: "ETA + live map embed" },
];

const services = [
  {
    title: "Bikes",
    desc: "City commuters and quick errands — surfaced by proximity, price, and verification.",
    tag: "Popular",
  },
  {
    title: "Cars",
    desc: "Longer rentals with structured deposits and owner-transparent economics.",
    tag: "Premium",
  },
  {
    title: "Doorstep delivery",
    desc: "Riders bridge owner garages to customer pins with tracked milestones.",
    tag: "Core",
  },
];

const workflow = [
  { step: "01", title: "Discover", body: "Search by area, vehicle type, budget, and live availability." },
  { step: "02", title: "Book & pay", body: "Lock the rental with Stripe-backed deposits when configured." },
  { step: "03", title: "Dispatch", body: "AI ranks riders by distance, availability, and route fit." },
  { step: "04", title: "Track", body: "Live coordinates stream into your dashboard map view." },
  { step: "05", title: "Handover", body: "OTP verifies the rider-to-customer transfer at the curb." },
];

const aiFeatures = [
  { title: "Smart recommendations", copy: "Preference-aware ranking across inventory you actually have on MongoDB." },
  { title: "Rider matching", copy: "Gemini evaluates live rider signals against booking context." },
  { title: "Dynamic pricing", copy: "Demand, seasonality, and utilization inputs tuned for fairness." },
  { title: "Fraud signals", copy: "Pattern checks on accounts, bookings, and payment anomalies." },
  { title: "Route intelligence", copy: "Distance and ETA reasoning for dispatch transparency." },
  { title: "Support copilot", copy: "Policy-aware answers grounded in your platform rules." },
];

const roles = [
  {
    role: "Riders",
    title: "Keep the city moving.",
    points: ["AI-suggested jobs", "Telemetry push to customers", "Pickup + delivery checkpoints"],
  },
  {
    role: "Owners",
    title: "Monetize every idle hour.",
    points: ["Listing & media uploads", "Verification workflow", "Earnings & commission clarity"],
  },
  {
    role: "Customers",
    title: "Book like hailing a cab.",
    points: ["Verified inventory only", "Live tracking", "OTP-secured keys handoff"],
  },
  {
    role: "Admins",
    title: "Full-stack control.",
    points: ["User directory", "Vehicle approvals", "Platform analytics snapshots"],
  },
];

const faqs = [
  {
    q: "Is this production-ready?",
    a: "The stack is built for real operations: JWT auth, MongoDB, Stripe webhooks, and role-separated dashboards. You still configure keys, DNS, and compliance for your market.",
  },
  {
    q: "How do deliveries work?",
    a: "Owners stage vehicles; riders claim bookings, log pickup, stream GPS breadcrumbs, and customers confirm via OTP when the vehicle arrives.",
  },
  {
    q: "What powers the AI features?",
    a: "Server-side Gemini agents receive structured booking, rider, and policy context — no client-side model keys.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fafafa] text-[#0a0a0b] dark:bg-[#050507] dark:text-white">
      <div className="fixed inset-0 -z-10 mesh-bg" />
      <div className="fixed inset-0 -z-10 animate-drift opacity-90 dark:opacity-100">
        <div className="absolute left-[8%] top-[18%] h-[380px] w-[380px] rounded-full bg-[var(--brand)] opacity-25 blur-[100px] dark:opacity-[0.07]" />
        <div className="absolute right-[5%] top-[30%] h-[320px] w-[320px] rounded-full bg-cyan-400 opacity-20 blur-[90px] dark:opacity-[0.11]" />
        <div className="absolute bottom-[10%] left-[35%] h-[280px] w-[280px] rounded-full bg-violet-500 opacity-15 blur-[80px] dark:opacity-[0.09]" />
      </div>
      <div className="noise-layer pointer-events-none fixed inset-0 -z-10" />

      <MarketingHeader />

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-10">
        <div className="flex flex-col justify-center">
          <div className="reveal-chip mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-black/[0.08] bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-600 shadow-sm dark:border-white/10 dark:bg-white/[0.06] dark:text-neutral-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)] shadow-[0_0_12px_var(--brand)]" />
            Rent · Deliver · Track
          </div>
          <h1 className="max-w-[14ch] text-5xl font-black leading-[0.92] tracking-[-0.055em] sm:text-6xl lg:text-[4.25rem] xl:text-[4.75rem]">
            Your city.
            <span className="text-gradient block">One tap away.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-xl">
            Veyra is the mobility-grade rental stack for bikes and cars — AI-assisted discovery,
            rider dispatch, live tracking, and payments that behave like{" "}
            <span className="font-bold text-[#0a0a0b] dark:text-white">Uber-class</span> products.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/register?role=customer" className="primary-button px-8 py-4 text-base">
              Book a vehicle
            </Link>
            <Link href="/register?role=owner" className="secondary-button px-8 py-4 text-base">
              List & earn
            </Link>
            <Link
              href="/login"
              className="px-4 text-center text-sm font-bold text-neutral-500 underline-offset-4 hover:text-[#0a0a0b] hover:underline dark:text-neutral-400 dark:hover:text-[var(--brand)] sm:text-left"
            >
              Already on Veyra? Sign in
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="glass-card rounded-2xl p-4 sm:p-5">
                <p className="text-2xl font-black text-[#0a0a0b] dark:text-white sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {s.label}
                </p>
                <p className="mt-2 text-[11px] leading-snug text-neutral-500 dark:text-neutral-500">{s.hint}</p>
              </div>
            ))}
          </div>
        </div>

        {/* App preview */}
        <div className="relative flex items-center justify-center lg:justify-end">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-[var(--brand)]/30 via-transparent to-cyan-400/20 blur-2xl dark:from-[var(--brand)]/10" />
          <div className="relative w-full max-w-[400px]">
            <div className="rounded-[2.75rem] border border-black/[0.08] bg-[#0a0a0b] p-3 shadow-[0_40px_120px_rgba(0,0,0,0.35)] dark:border-white/10">
              <div className="overflow-hidden rounded-[2.35rem] bg-gradient-to-b from-neutral-900 to-black">
                <div className="flex items-center justify-between px-6 pb-2 pt-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--brand)]">
                      Live session
                    </p>
                    <p className="mt-1 text-2xl font-black text-white">Good evening</p>
                  </div>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[var(--brand)]">
                    Pro
                  </span>
                </div>
                <div className="mx-4 mt-4 rounded-2xl bg-white/[0.06] p-4 backdrop-blur">
                  <p className="text-xs font-bold text-white/50">Where to?</p>
                  <p className="mt-2 text-lg font-bold text-white">HSR Layout · Drop-off</p>
                  <div className="mt-4 flex gap-2">
                    <span className="rounded-full bg-[var(--brand)] px-3 py-1.5 text-xs font-black text-[#0a0a0b]">
                      Bike
                    </span>
                    <span className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-bold text-white/80">
                      Car
                    </span>
                    <span className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-bold text-white/80">
                      SUV
                    </span>
                  </div>
                </div>
                <div className="mt-4 space-y-2 px-4 pb-6">
                  {[
                    { t: "Verified Honda Activa · 1.2 km", p: "₹89/hr · Instant book", c: "bg-emerald-500/15 text-emerald-300" },
                    { t: "Hyundai i20 · Airport-ready", p: "₹1,499/day · Documents OK", c: "bg-cyan-500/15 text-cyan-200" },
                  ].map((row) => (
                    <div key={row.t} className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-black/40 px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-white">{row.t}</p>
                        <p className="text-xs text-white/45">{row.p}</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wide ${row.c}`}>
                        AI pick
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/dashboard/customer"
                  className="mx-4 mb-6 block rounded-2xl bg-[var(--brand)] py-4 text-center text-sm font-black text-[#0a0a0b] transition hover:bg-[var(--brand-hover)]"
                >
                  Continue in dashboard →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partner strip */}
      <section className="border-y border-black/[0.05] bg-white/60 py-8 backdrop-blur-md dark:border-white/[0.06] dark:bg-black/25">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p className="text-center text-xs font-black uppercase tracking-[0.25em] text-neutral-500 dark:text-neutral-400 sm:text-left">
            Designed like consumer mobility apps you already trust
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-end">
            {["City fleets", "Campus hubs", "Airport transfers", "Last-mile"].map((label) => (
              <span
                key={label}
                className="rounded-full border border-black/[0.07] bg-[#fafafa] px-4 py-2 text-xs font-bold text-neutral-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-neutral-300"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="section-heading">
          <p className="eyebrow">Services</p>
          <h2>Everything riders expect from Rapido & Uber — applied to rentals.</h2>
          <p>
            Fast discovery, transparent pricing cues, tracked fulfillment, and operational dashboards for every actor in the trip.
          </p>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {services.map((s) => (
            <article key={s.title} className="feature-card flex flex-col">
              <span className="w-fit rounded-full bg-[var(--brand)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#0a0a0b]">
                {s.tag}
              </span>
              <h3 className="mt-5 text-2xl font-black">{s.title}</h3>
              <p className="feat-muted mt-3 flex-1 text-sm leading-relaxed">{s.desc}</p>
              <Link href="/register?role=customer" className="secondary-button mt-8 w-fit text-xs">
                Explore inventory →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* How */}
      <section id="how" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <div className="rounded-[2rem] border border-black/[0.06] bg-[#0a0a0b] px-6 py-14 text-white shadow-2xl dark:border-white/10 dark:bg-gradient-to-br dark:from-neutral-950 dark:to-black md:px-12 lg:px-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.35em] text-[var(--brand)]">
              Delivery workflow
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Pickup to OTP — orchestrated.</h2>
            <p className="mt-4 text-neutral-400">
              The same clarity as Ola trips: milestones you can message to customers support teams.
            </p>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-5">
            {workflow.map((w) => (
              <div
                key={w.step}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-[var(--brand)]/40 hover:bg-white/[0.07]"
              >
                <span className="font-mono text-xs font-bold text-[var(--brand)]">{w.step}</span>
                <h3 className="mt-3 text-lg font-black">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="platform" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="section-heading">
          <p className="eyebrow">Four consoles</p>
          <h2>Role-native workspaces.</h2>
          <p>Customers feel like passengers. Operators feel like fleet leads. Admins keep the marketplace honest.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {roles.map((item) => (
            <article key={item.role} className="feature-card">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#a16207] dark:text-[var(--brand)]">
                {item.role}
              </p>
              <h3 className="mt-4 text-xl font-black">{item.title}</h3>
              <ul className="feat-muted mt-6 space-y-3 text-sm">
                {item.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-1.5 h-1 w-4 shrink-0 rounded-full bg-[var(--brand)]" />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* AI */}
      <section id="ai" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="section-heading">
          <p className="eyebrow">Gemini intelligence</p>
          <h2>AI that ships with your marketplace — not slideware.</h2>
          <p>
            Structured agents consume MongoDB-grounded payloads so recommendations, dispatch reasoning, and support stay contextual.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {aiFeatures.map((feature) => (
            <article key={feature.title} className="feature-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand)]/25 text-lg font-black text-[#0a0a0b] dark:bg-[var(--brand)]/15 dark:text-[var(--brand)]">
                ✦
              </div>
              <h3 className="mt-5 text-lg font-black">{feature.title}</h3>
              <p className="feat-muted mt-3 text-sm leading-relaxed">{feature.copy}</p>
              <p className="mt-6 inline-flex rounded-full border border-black/[0.08] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-neutral-600 dark:border-white/10 dark:text-neutral-400">
                Live API context
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section id="trust" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="rounded-[2rem] border border-black/[0.06] bg-white p-8 shadow-xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-none lg:p-10">
            <p className="eyebrow">Trust architecture</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Security layers riders recognize — JWT, RBAC, OTP, Stripe.
            </h2>
            <ul className="mt-8 space-y-4 text-neutral-600 dark:text-neutral-400">
              {[
                "HTTP-only session cookies with signed JWT payloads",
                "Verification gates before listings surface publicly",
                "Stripe Checkout + webhook reconciliation into bookings",
                "Ratings surfaces for vehicles, owners, and riders post-trip",
              ].map((line) => (
                <li key={line} className="flex gap-3 text-sm leading-relaxed">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/register?role=owner" className="primary-button mt-10">
              Start owner onboarding
            </Link>
          </div>
          <div className="flex flex-col justify-between rounded-[2rem] border border-[var(--brand)]/35 bg-gradient-to-br from-[var(--brand)]/20 via-white to-cyan-100/40 p-8 dark:from-[var(--brand)]/10 dark:via-transparent dark:to-cyan-500/10 lg:p-10">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.25em] text-[#0a0a0b]/70 dark:text-[var(--brand)]">
                Revenue clarity
              </p>
              <h3 className="mt-4 text-2xl font-black text-[#0a0a0b] dark:text-white">
                Owner dashboards expose utilization and commission — like enterprise mobility ERPs.
              </h3>
            </div>
            <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white/80 p-6 backdrop-blur dark:border-white/10 dark:bg-black/40">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                Sample signal
              </p>
              <p className="mt-3 text-3xl font-black text-[#0a0a0b] dark:text-[var(--brand)]">₹42,800</p>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Projected monthly owner GMV at scale</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6 lg:pb-28">
        <div className="section-heading mb-10">
          <p className="eyebrow">FAQ</p>
          <h2>Answers before you throttle traffic.</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-black/[0.06] bg-white open:border-[var(--brand)]/40 open:shadow-lg dark:border-white/10 dark:bg-white/[0.04]"
            >
              <summary className="cursor-pointer list-none px-5 py-4 font-black text-[#0a0a0b] dark:text-white [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.q}
                  <span className="text-xl text-neutral-400 transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="border-t border-black/[0.06] px-5 pb-5 pt-3 text-sm leading-relaxed text-neutral-600 dark:border-white/10 dark:text-neutral-400">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-black/[0.06] bg-[#0a0a0b] px-8 py-14 text-center text-white md:px-16 md:py-16 dark:border-white/10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_-20%,rgba(232,255,90,0.35),transparent_55%)]" />
          <div className="relative">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.35em] text-[var(--brand)]">
              Ship confidently
            </p>
            <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">
              Launch a mobility-grade rental surface today.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-neutral-400">
              Sign up, list inventory, book a delivery path, and stress-test rider telemetry — without ripping out your stack tomorrow.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/register?role=customer" className="primary-button px-10 py-4 text-base">
                Create rider account
              </Link>
              <Link href="/dashboard" className="secondary-button border-white/20 bg-transparent px-10 py-4 text-base text-white hover:bg-white/10">
                Go to dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </main>
  );
}

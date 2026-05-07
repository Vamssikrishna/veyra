import Link from "next/link";
import { BrandLogoMark } from "@/components/brand-logo";

const COLS = [
  {
    title: "Product",
    links: [
      { href: "/#services", label: "Rentals & delivery" },
      { href: "/#how", label: "How it works" },
      { href: "/#ai", label: "AI engine" },
      { href: "/register?role=owner", label: "List a vehicle" },
    ],
  },
  {
    title: "Roles",
    links: [
      { href: "/register?role=customer", label: "Ride / book" },
      { href: "/register?role=owner", label: "Earn as owner" },
      { href: "/register?role=rider", label: "Deliver as rider" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/#trust", label: "Trust & safety" },
      { href: "#", label: "Privacy" },
      { href: "#", label: "Terms" },
      { href: "#", label: "Contact" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="relative border-t border-black/[0.06] bg-[#fafafa] px-6 py-16 dark:border-white/[0.08] dark:bg-[#050507] lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandLogoMark size="lg" />
              <span className="text-2xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
                Veyra
              </span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Peer-to-peer bikes & cars with doorstep delivery, intelligent rider matching,
              and payments built for real cities — not slide decks.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider dark:border-white/10 dark:bg-white/[0.06]">
                Web · Mobile-ready
              </span>
              <span className="rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider dark:border-white/10 dark:bg-white/[0.06]">
                Stripe · MongoDB
              </span>
            </div>
          </div>
          {COLS.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-500">
                {col.title}
              </p>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm font-semibold text-neutral-800 transition hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-[var(--brand)]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="lg:col-span-2">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-neutral-500">
              Get the app experience
            </p>
            <p className="mt-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Use Veyra on the web today. Add your fleet, complete a booking, and track delivery
              in one session.
            </p>
            <Link
              href="/dashboard"
              className="primary-button inline-flex w-full justify-center sm:w-auto"
            >
              Open dashboard
            </Link>
          </div>
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-black/[0.06] pt-8 text-xs text-neutral-500 dark:border-white/[0.08] md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Veyra. Built for urban mobility operators.</p>
          <p className="font-mono text-[10px] uppercase tracking-widest">
            Bengaluru · Mumbai · Delhi NCR · Hyderabad
          </p>
        </div>
      </div>
    </footer>
  );
}

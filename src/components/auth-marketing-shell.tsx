import Link from "next/link";
import { BrandLogoLink } from "@/components/brand-logo";

export function AuthMarketingShell({
  children,
  eyebrow,
  headline,
  highlight,
}: {
  children: React.ReactNode;
  eyebrow: string;
  headline: string;
  highlight: string;
}) {
  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#fafafa] text-[#0a0a0b] dark:bg-[#050507] dark:text-white">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 top-0 h-[520px] w-[520px] rounded-full bg-[var(--brand)] opacity-[0.14] blur-[120px] dark:opacity-[0.09]" />
        <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-[#22d3ee] opacity-[0.08] blur-[100px] dark:opacity-[0.12]" />
      </div>

      <aside className="relative hidden w-[44%] flex-col justify-between border-r border-black/[0.06] bg-[#0a0a0b] px-10 py-12 text-white lg:flex xl:px-14">
        <div className="absolute inset-0 bg-[linear-gradient(165deg,rgba(232,255,90,0.12)_0%,transparent_42%,rgba(34,211,238,0.06)_100%)]" />
        <div className="relative">
          <BrandLogoLink href="/" size="md" variant="onDark" />
          <p className="mt-16 font-mono text-[11px] font-bold uppercase tracking-[0.35em] text-white/45">
            {eyebrow}
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-black leading-[1.05] tracking-tight xl:text-5xl">
            {headline}{" "}
            <span className="text-[var(--brand)]">{highlight}</span>
          </h1>
          <ul className="mt-10 space-y-4 text-sm text-white/70">
            <li className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
              Bank-grade JWT sessions and encrypted credentials.
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
              Role workspaces for customers, owners, riders, and admins.
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
              Stripe deposits, live dispatch, and Gemini-assisted support.
            </li>
          </ul>
        </div>
        <div className="relative grid grid-cols-3 gap-4 border-t border-white/10 pt-10">
          {[
            { v: "24/7", l: "Operations" },
            { v: "OTP", l: "Secure handover" },
            { v: "GPS", l: "Live tracking" },
          ].map((s) => (
            <div key={s.l}>
              <p className="text-2xl font-black text-[var(--brand)]">{s.v}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-white/40">
                {s.l}
              </p>
            </div>
          ))}
        </div>
      </aside>

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <BrandLogoLink href="/" size="sm" />
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-wider text-neutral-500 hover:text-[var(--brand)] dark:text-neutral-400"
          >
            Back home
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogoLink } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV = [
  { href: "/#services", label: "Services" },
  { href: "/#how", label: "How it works" },
  { href: "/#ai", label: "AI" },
  { href: "/#trust", label: "Safety" },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-[#fafafa]/85 backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#050507]/80">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
        <BrandLogoLink showTagline />

        <div className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-bold text-neutral-600 transition hover:text-[#0a0a0b] dark:text-neutral-400 dark:hover:text-[var(--brand)]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-neutral-700 transition hover:bg-black/[0.04] sm:inline-flex dark:text-neutral-200 dark:hover:bg-white/[0.06]"
          >
            Sign in
          </Link>
          <Link
            href="/register?role=customer"
            className="hidden rounded-full bg-[#0a0a0b] px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 dark:bg-[var(--brand)] dark:text-[#0a0a0b] dark:shadow-[var(--brand)]/25 sm:inline-flex"
          >
            Book now
          </Link>
          <Link
            href="/dashboard"
            className="hidden rounded-full border border-black/[0.1] px-4 py-2.5 text-sm font-bold transition hover:border-[var(--brand)] hover:text-[#0a0a0b] md:inline-flex dark:border-white/15 dark:hover:border-[var(--brand)] dark:hover:text-[var(--brand)]"
          >
            Dashboard
          </Link>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-lg font-bold lg:hidden dark:border-white/10 dark:bg-white/[0.06]"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="border-t border-black/[0.06] bg-[#fafafa] px-4 py-5 dark:border-white/[0.08] dark:bg-[#050507] lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl px-3 py-3 text-base font-bold text-neutral-800 dark:text-neutral-200"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <hr className="my-2 border-black/[0.06] dark:border-white/[0.08]" />
            <Link
              href="/login"
              className="rounded-xl px-3 py-3 text-base font-bold"
              onClick={() => setOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/register?role=customer"
              className="primary-button mt-2 justify-center"
              onClick={() => setOpen(false)}
            >
              Book now
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

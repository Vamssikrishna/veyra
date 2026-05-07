"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogoLink } from "@/components/brand-logo";

const NAV: Record<string, { href: string; label: string }[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Discover & book" },
    { href: "/dashboard/customer#history", label: "Bookings" },
    { href: "/dashboard/customer#support", label: "AI support" },
  ],
  owner: [{ href: "/dashboard/owner", label: "Fleet & earnings" }],
  rider: [{ href: "/dashboard/rider", label: "Delivery ops" }],
  admin: [{ href: "/dashboard/admin", label: "Control center" }],
};

export function DashboardSidebar({
  role,
  email,
}: {
  role: string;
  email: string;
}) {
  const pathname = usePathname();
  const links = NAV[role] ?? NAV.customer;

  return (
    <aside className="hidden w-[272px] shrink-0 flex-col border-r border-black/[0.06] bg-[#0a0a0b] text-white lg:flex dark:border-white/[0.06]">
      <div className="flex h-full flex-col gap-8 px-5 py-8">
        <BrandLogoLink href="/" size="md" variant="onDark" showTagline={false} className="px-1" />

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">
            Signed in
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-white">{email}</p>
          <p className="mt-2 inline-flex rounded-full bg-[var(--brand)]/15 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-[var(--brand)]">
            {role}
          </p>
        </div>

        <nav className="flex flex-col gap-1">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">
            Navigate
          </p>
          {links.map((item) => {
            const base = item.href.split("#")[0];
            const active = pathname === base;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-[var(--brand)] text-[#0a0a0b] shadow-[0_8px_30px_rgba(232,255,90,0.25)]"
                    : "text-neutral-400 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-dashed border-white/15 p-4">
          <p className="text-xs leading-relaxed text-neutral-500">
            Need help? Use AI support in the customer workspace or email your ops lead.
          </p>
          <Link
            href="/#faq"
            className="mt-3 inline-flex text-xs font-black text-[var(--brand)] hover:underline"
          >
            Read FAQ →
          </Link>
        </div>
      </div>
    </aside>
  );
}

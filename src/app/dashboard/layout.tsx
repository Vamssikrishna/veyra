import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { getServerSession } from "@/lib/auth/session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#f4f4f5] text-[#0a0a0b] dark:bg-[#050507] dark:text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 mesh-bg opacity-60 dark:opacity-100" />
      <DashboardSidebar role={session.role} email={session.email} />
      <div className="relative flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] bg-white/85 px-4 py-3 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0a0a0b]/85 lg:px-8 lg:py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm font-black text-neutral-500 transition hover:text-[#0a0a0b] dark:text-neutral-400 dark:hover:text-[var(--brand)] lg:hidden"
            >
              ← Home
            </Link>
            <div className="hidden lg:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-500 dark:text-neutral-500">
                Veyra console
              </p>
              <p className="text-sm font-black capitalize text-[#0a0a0b] dark:text-white">
                {session.role} workspace
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden rounded-full border border-black/[0.08] px-4 py-2 text-xs font-bold text-neutral-600 transition hover:border-[var(--brand)] hover:text-[#0a0a0b] md:inline-flex dark:border-white/10 dark:text-neutral-300 dark:hover:text-[var(--brand)]"
            >
              Marketing site
            </Link>
            <ThemeToggle />
            <LogoutButton />
          </div>
        </header>
        <div className="relative flex-1 px-4 py-8 lg:px-10 lg:py-10">{children}</div>
      </div>
    </div>
  );
}

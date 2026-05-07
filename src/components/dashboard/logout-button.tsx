"use client";

export function LogoutButton() {
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <button
      type="button"
      onClick={() => void logout()}
      className="rounded-full border border-black/[0.1] bg-white px-4 py-2.5 text-xs font-black text-[#0a0a0b] shadow-sm transition hover:border-[var(--brand)] dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-[var(--brand)]"
    >
      Sign out
    </button>
  );
}

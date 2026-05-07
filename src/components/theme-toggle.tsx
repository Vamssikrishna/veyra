"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <span className="inline-flex h-10 w-10 rounded-xl border border-black/10 bg-neutral-100 dark:border-white/15 dark:bg-white/5" />
    );
  }

  const active = resolvedTheme ?? theme;

  return (
    <button
      type="button"
      onClick={() => setTheme(active === "dark" ? "light" : "dark")}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white text-lg text-[#0a0a0b] shadow-sm transition hover:border-[var(--brand)] dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-[var(--brand)] dark:hover:bg-[var(--brand)]/10"
      aria-label="Toggle theme"
    >
      {active === "dark" ? "☀" : "🌙"}
    </button>
  );
}

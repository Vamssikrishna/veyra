"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      const hint = typeof data.hint === "string" ? data.hint : "";
      setMsg(
        hint
          ? `${data.message ?? "Login failed."}\n\n${hint}`
          : (data.message ?? "Login failed."),
      );
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <div className="relative w-full max-w-md">
      <div className="absolute -top-2 right-0 sm:-top-4">
        <ThemeToggle />
      </div>
      <div className="rounded-[1.75rem] border border-black/[0.06] bg-white/95 p-8 shadow-[0_24px_80px_rgba(10,10,11,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0f0f12]/95 dark:shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-neutral-500 dark:text-neutral-400">
          Secure access
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          JWT sessions, encrypted passwords, and role-aware dashboards — same trust bar as consumer mobility apps.
        </p>
        {msg && (
          <p className="mt-4 whitespace-pre-wrap rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-800 dark:text-rose-100">
            {msg}
          </p>
        )}
        <form className="mt-8 flex flex-col gap-4" onSubmit={submit}>
          <div>
            <label htmlFor="login-email" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Email
            </label>
            <input
              id="login-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="dash-input mt-1.5 w-full py-3"
              placeholder="you@company.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Password
            </label>
            <input
              id="login-password"
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="dash-input mt-1.5 w-full py-3"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="primary-button mt-2 w-full py-4 text-base">
            Continue
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-neutral-600 dark:text-neutral-400">
          New to Veyra?{" "}
          <Link href="/register" className="font-black text-[#0a0a0b] underline-offset-4 hover:underline dark:text-[var(--brand)]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

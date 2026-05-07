"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const ROLES: { id: string; label: string; hint: string }[] = [
  { id: "customer", label: "Customer", hint: "Book & track" },
  { id: "owner", label: "Owner", hint: "List fleet" },
  { id: "rider", label: "Rider", hint: "Deliver" },
];

export function RegisterForm({ defaultRole }: { defaultRole: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      const hint = typeof data.hint === "string" ? data.hint : "";
      setMsg(
        hint
          ? `${data.message ?? "Registration failed."}\n\n${hint}`
          : (data.message ?? "Registration failed."),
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
          Join Veyra
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
          Create account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Pick how you operate — we route you to the right console after signup.
        </p>
        {msg && (
          <p className="mt-4 whitespace-pre-wrap rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-800 dark:text-rose-100">
            {msg}
          </p>
        )}
        <form className="mt-8 flex flex-col gap-4" onSubmit={submit}>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">Role</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`rounded-xl border px-2 py-3 text-center transition ${
                    role === r.id
                      ? "border-[var(--brand)] bg-[var(--brand)]/15 shadow-[0_0_0_1px_rgba(232,255,90,0.4)]"
                      : "border-black/[0.08] bg-neutral-50 hover:border-neutral-300 dark:border-white/10 dark:bg-white/[0.04]"
                  }`}
                >
                  <span className="block text-xs font-black text-[#0a0a0b] dark:text-white">{r.label}</span>
                  <span className="mt-0.5 block text-[10px] font-semibold text-neutral-500">{r.hint}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="reg-name" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Full name
            </label>
            <input
              id="reg-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="dash-input mt-1.5 w-full py-3"
              placeholder="Alex Rider"
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Email
            </label>
            <input
              id="reg-email"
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
            <label htmlFor="reg-password" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Password
            </label>
            <input
              id="reg-password"
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="dash-input mt-1.5 w-full py-3"
              placeholder="Min. 8 characters"
              autoComplete="new-password"
            />
          </div>
          <button type="submit" className="primary-button mt-2 w-full py-4 text-base">
            Continue
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-neutral-600 dark:text-neutral-400">
          Already registered?{" "}
          <Link href="/login" className="font-black text-[#0a0a0b] underline-offset-4 hover:underline dark:text-[var(--brand)]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

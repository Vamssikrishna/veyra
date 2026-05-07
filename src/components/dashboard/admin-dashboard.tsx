"use client";

import { useEffect, useState } from "react";

type Vehicle = {
  _id: string;
  brandModel?: string;
  verificationStatus?: string;
};

type AdminUserRow = {
  _id?: string;
  email?: string;
  role?: string;
};

export function AdminDashboard() {
  const [analytics, setAnalytics] = useState<unknown>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function refresh() {
    const [a, u, v] = await Promise.all([
      fetch("/api/admin/analytics"),
      fetch("/api/admin/users"),
      fetch("/api/vehicles"),
    ]);
    setAnalytics(await a.json());
    const ud = await u.json();
    const vd = await v.json();
    if (u.ok) setUsers((ud.users as AdminUserRow[] | undefined) ?? []);
    if (v.ok) setVehicles(vd.vehicles ?? []);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function setVerification(id: string, status: "approved" | "rejected") {
    const res = await fetch(`/api/vehicles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationStatus: status }),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Vehicle updated." : "Failed."));
    void refresh();
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <header className="rounded-[1.75rem] border border-black/[0.06] bg-white/90 px-6 py-8 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-500">
          Administrator
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
          Marketplace governance
        </h1>
        <p className="mt-3 max-w-3xl text-neutral-600 dark:text-neutral-400">
          Observability across users, listings, and booking throughput — approve vehicles before they surface on discovery.
        </p>
      </header>

      {msg && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-5 py-4 text-sm font-bold text-rose-900 dark:text-rose-100">
          {msg}
        </div>
      )}

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Telemetry overview</h2>
        <pre className="mt-3 max-h-64 overflow-auto rounded-2xl border border-black/[0.06] bg-[#0a0a0b] p-4 text-xs text-[var(--brand)] dark:border-white/10">
          {JSON.stringify(analytics, null, 2)}
        </pre>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Identity directory</h2>
        <div className="mt-4 max-h-72 overflow-auto rounded-2xl border border-black/[0.06] bg-white/80 dark:border-white/10 dark:bg-white/[0.03]">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-neutral-100/95 backdrop-blur dark:bg-neutral-900/95">
              <tr>
                <th className="p-3 font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Email
                </th>
                <th className="p-3 font-black uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Role
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row._id} className="border-t border-black/[0.06] dark:border-white/[0.06]">
                  <td className="p-3 font-semibold text-[#0a0a0b] dark:text-white">{row.email}</td>
                  <td className="p-3 capitalize text-neutral-600 dark:text-neutral-400">{row.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Vehicle certification desk</h2>
        <div className="mt-4 space-y-3">
          {vehicles
            .filter((v) => v.verificationStatus === "pending")
            .map((v) => (
              <div
                key={v._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div>
                  <p className="font-black text-[#0a0a0b] dark:text-white">{v.brandModel}</p>
                  <p className="text-xs text-neutral-500">{v._id}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="primary-button text-xs" onClick={() => void setVerification(v._id, "approved")}>
                    Approve
                  </button>
                  <button type="button" className="secondary-button text-xs" onClick={() => void setVerification(v._id, "rejected")}>
                    Reject
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

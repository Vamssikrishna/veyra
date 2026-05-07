"use client";

import { FormEvent, useEffect, useState } from "react";

type Booking = {
  _id: string;
  status?: string;
  pickupLocation?: string;
  deliveryLocation?: string;
  riderAssignmentStatus?: string;
};

export function RiderDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [available, setAvailable] = useState(true);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [bookingFocus, setBookingFocus] = useState("");
  const [traceLat, setTraceLat] = useState("");
  const [traceLng, setTraceLng] = useState("");
  const [eta, setEta] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/bookings");
    const data = await res.json();
    if (res.ok) setBookings(data.bookings ?? []);
  }

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 15000);
    return () => clearInterval(id);
  }, []);

  async function savePresence(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        riderProfile: {
          available,
          currentLat: Number(lat),
          currentLng: Number(lng),
        },
      }),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Presence updated." : "Failed."));
  }

  async function accept(bookingId: string) {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignSelfAsRider: true }),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Assigned." : "Assign failed."));
    void refresh();
  }

  async function pickup(bookingId: string) {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pickedUp: true }),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Pickup logged." : "Failed."));
    void refresh();
  }

  async function pushTelemetry(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/bookings/${bookingFocus}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        riderLat: Number(traceLat),
        riderLng: Number(traceLng),
        etaMinutes: eta ? Number(eta) : undefined,
      }),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Telemetry synced." : "Failed."));
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <header className="rounded-[1.75rem] border border-black/[0.06] bg-white/90 px-6 py-8 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-500">
          Rider
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
          Delivery operations
        </h1>
        <p className="mt-3 max-w-2xl text-neutral-600 dark:text-neutral-400">
          Broadcast coordinates for AI matching, claim routes, stream GPS updates to customers, and confirm owner pickups.
        </p>
      </header>

      {msg && (
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-4 text-sm font-bold text-indigo-900 dark:text-indigo-100">
          {msg}
        </div>
      )}

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Presence mesh</h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={savePresence}>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
            Available for AI dispatch
          </label>
          <span />
          <input required value={lat} onChange={(e) => setLat(e.target.value)} placeholder="Latitude" className="dash-input w-full" />
          <input required value={lng} onChange={(e) => setLng(e.target.value)} placeholder="Longitude" className="dash-input w-full" />
          <button type="submit" className="primary-button md:col-span-2">
            Publish telemetry anchor
          </button>
        </form>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Live breadcrumb publisher</h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={pushTelemetry}>
          <input required value={bookingFocus} onChange={(e) => setBookingFocus(e.target.value)} placeholder="Active booking id" className="dash-input w-full md:col-span-2" />
          <input required value={traceLat} onChange={(e) => setTraceLat(e.target.value)} placeholder="Rider latitude" className="dash-input w-full" />
          <input required value={traceLng} onChange={(e) => setTraceLng(e.target.value)} placeholder="Rider longitude" className="dash-input w-full" />
          <input value={eta} onChange={(e) => setEta(e.target.value)} placeholder="ETA minutes" className="dash-input w-full md:col-span-2" />
          <button type="submit" className="secondary-button md:col-span-2">
            Push GPS pulse
          </button>
        </form>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Job queue</h2>
        <div className="mt-4 space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="rounded-2xl border border-black/[0.06] bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <p className="font-black text-[#0a0a0b] dark:text-white">{b._id}</p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">{b.pickupLocation} → {b.deliveryLocation}</p>
              <p className="text-xs">{b.status} · {b.riderAssignmentStatus}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="primary-button text-xs" onClick={() => accept(b._id)}>
                  Claim route
                </button>
                <button type="button" className="secondary-button text-xs" onClick={() => pickup(b._id)}>
                  Confirm owner pickup
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

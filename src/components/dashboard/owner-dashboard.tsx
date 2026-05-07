"use client";

import { FormEvent, useEffect, useState } from "react";

type Vehicle = {
  _id: string;
  brandModel?: string;
  verificationStatus?: string;
  priceLabel?: string;
};

export function OwnerDashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [analytics, setAnalytics] = useState<unknown>(null);
  const [brandModel, setBrandModel] = useState("");
  const [type, setType] = useState("");
  const [location, setLocation] = useState("");
  const [availability, setAvailability] = useState("");
  const [priceAmount, setPriceAmount] = useState("");
  const [priceUnit, setPriceUnit] = useState<"hour" | "day">("hour");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function refresh() {
    const [vRes, aRes] = await Promise.all([
      fetch("/api/vehicles?mine=true"),
      fetch("/api/analytics/owner"),
    ]);
    const vData = await vRes.json();
    const aData = await aRes.json();
    if (vRes.ok) setVehicles(vData.vehicles ?? []);
    if (aRes.ok) setAnalytics(aData);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    const urls: string[] = [...imageUrls];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) urls.push(data.url);
    }
    setImageUrls(urls);
    setMsg(`Uploaded ${urls.length} media URLs`);
  }

  async function createListing(e: FormEvent) {
    e.preventDefault();
    const body = {
      brandModel,
      type,
      location,
      availability,
      priceAmount: Number(priceAmount),
      priceUnit,
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      imageUrls,
    };
    const res = await fetch("/api/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Listing saved." : "Failed."));
    if (res.ok) void refresh();
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <header className="rounded-[1.75rem] border border-black/[0.06] bg-white/90 px-6 py-8 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-500">
          Owner
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
          Fleet & earnings
        </h1>
        <p className="mt-3 max-w-2xl text-neutral-600 dark:text-neutral-400">
          Publish verified-ready listings with imagery and coordinates for proximity discovery —
          track how bookings reference your vehicles.
        </p>
      </header>

      {msg && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm font-bold text-emerald-900 dark:text-emerald-200">
          {msg}
        </div>
      )}

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Revenue signals</h2>
        <pre className="mt-3 max-h-48 overflow-auto rounded-2xl border border-black/[0.06] bg-[#0a0a0b] p-4 text-xs text-[var(--brand)] dark:border-white/10">
          {JSON.stringify(analytics, null, 2)}
        </pre>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Create listing</h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={createListing}>
          <input required value={brandModel} onChange={(e) => setBrandModel(e.target.value)} placeholder="Brand / model" className="dash-input w-full" />
          <input required value={type} onChange={(e) => setType(e.target.value)} placeholder="Vehicle type" className="dash-input w-full" />
          <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Garage / pickup location" className="dash-input w-full" />
          <input required value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="Availability window" className="dash-input w-full" />
          <input required value={priceAmount} onChange={(e) => setPriceAmount(e.target.value)} placeholder="Price amount (number)" className="dash-input w-full" />
          <select value={priceUnit} onChange={(e) => setPriceUnit(e.target.value as "hour" | "day")} className="dash-input w-full">
            <option value="hour">Per hour</option>
            <option value="day">Per day</option>
          </select>
          <input value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="Latitude" className="dash-input w-full" />
          <input value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="Longitude" className="dash-input w-full" />
          <label className="md:col-span-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            Vehicle imagery (stored under /public/uploads)
            <input type="file" multiple accept="image/*" className="mt-2 block w-full text-sm" onChange={(e) => void uploadFiles(e.target.files)} />
          </label>
          <button type="submit" className="primary-button md:col-span-2">
            Submit for admin verification
          </button>
        </form>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">Your fleet</h2>
        <div className="mt-4 space-y-3">
          {vehicles.map((v) => (
            <div key={v._id} className="rounded-2xl border border-black/[0.06] bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
              <p className="font-black text-[#0a0a0b] dark:text-white">{v.brandModel}</p>
              <p className="text-xs text-slate-500">{v._id}</p>
              <p className="text-sm">{v.priceLabel}</p>
              <p className="mt-2 text-sm capitalize font-bold text-emerald-700 dark:text-[var(--brand)]">{v.verificationStatus}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

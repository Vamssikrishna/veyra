"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Vehicle = {
  _id: string;
  brandModel?: string;
  type?: string;
  location?: string;
  priceAmount?: number;
  priceUnit?: string;
  priceLabel?: string;
  verificationStatus?: string;
};

type Booking = {
  _id: string;
  status?: string;
  deliveryLocation?: string;
  pickupLocation?: string;
  handoverOtp?: string;
  otpStatus?: string;
  paymentStatus?: string;
  riderCurrentLat?: number;
  riderCurrentLng?: number;
  etaMinutes?: number;
  riderAssignmentStatus?: string;
  vehicle?: Vehicle;
};

export function CustomerDashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sort, setSort] = useState("newest");
  const [vehicleId, setVehicleId] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [rentalDuration, setRentalDuration] = useState("");
  const [pickupLat, setPickupLat] = useState("");
  const [pickupLng, setPickupLng] = useState("");
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatReply, setChatReply] = useState("");
  const [trackBookingId, setTrackBookingId] = useState<string | null>(null);
  const [tracked, setTracked] = useState<Booking | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const loadVehicles = useCallback(async () => {
    const params = new URLSearchParams({
      verifiedOnly: "true",
      sort,
    });
    if (q) params.set("q", q);
    if (type) params.set("type", type);
    if (priceMin) params.set("priceMin", priceMin);
    if (priceMax) params.set("priceMax", priceMax);
    const res = await fetch(`/api/vehicles?${params}`);
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.message ?? "Vehicle search failed.");
      return;
    }
    setVehicles(data.vehicles ?? []);
    setMsg(null);
  }, [priceMax, priceMin, q, sort, type]);

  const loadBookings = useCallback(async () => {
    const res = await fetch("/api/bookings");
    const data = await res.json();
    if (!res.ok) return;
    setBookings(data.bookings ?? []);
  }, []);

  useEffect(() => {
    void loadBookings();
    const t = setInterval(() => void loadBookings(), 12000);
    return () => clearInterval(t);
  }, [loadBookings]);

  useEffect(() => {
    if (!trackBookingId) return;
    setTracked(null);
    const poll = async () => {
      const res = await fetch(`/api/bookings/${trackBookingId}`);
      const data = await res.json();
      if (res.ok) setTracked(data.booking as Booking);
    };
    void poll();
    const id = setInterval(poll, 4000);
    return () => clearInterval(id);
  }, [trackBookingId]);

  async function submitBooking(e: FormEvent) {
    e.preventDefault();
    const body: Record<string, unknown> = {
      vehicleId,
      pickupLocation,
      deliveryLocation,
      rentalDuration,
    };
    const la = Number(pickupLat);
    const ln = Number(pickupLng);
    if (!Number.isNaN(la)) body.pickupLat = la;
    if (!Number.isNaN(ln)) body.pickupLng = ln;

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "Booking created." : "Booking failed."));
    if (res.ok) void loadBookings();
  }

  async function payDeposit(bookingId: string) {
    const res = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId }),
    });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    setMsg(data.message ?? "Payments require Stripe configuration.");
  }

  async function verifyOtp(bookingId: string, otp: string) {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp }),
    });
    const data = await res.json();
    setMsg(data.message ?? (res.ok ? "OTP verified." : "OTP failed."));
    void loadBookings();
  }

  async function runMatchAi(bookingId: string) {
    const res = await fetch(`/api/bookings/${bookingId}/match-ai`, {
      method: "POST",
    });
    const data = await res.json();
    setChatReply(JSON.stringify(data.result ?? data, null, 2));
  }

  async function sendChat(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: chatQuestion,
        booking: bookings[0] ?? {},
        policy: {
          deposits: "Security deposits are captured via Stripe Checkout when configured.",
          otp: "OTP verifies rider-to-customer handover.",
        },
      }),
    });
    const data = await res.json();
    setChatReply(JSON.stringify(data.result ?? data, null, 2));
  }

  const mapSrc =
    tracked?.riderCurrentLat !== undefined &&
    tracked?.riderCurrentLng !== undefined
      ? `https://www.google.com/maps?q=${tracked.riderCurrentLat},${tracked.riderCurrentLng}&z=14&output=embed`
      : tracked?.deliveryLocation
        ? `https://www.google.com/maps?q=${encodeURIComponent(tracked.deliveryLocation)}&output=embed`
        : null;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <header className="rounded-[1.75rem] border border-black/[0.06] bg-white/90 px-6 py-8 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-500">
          Customer
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-[#0a0a0b] dark:text-white">
          Book & track deliveries
        </h1>
        <p className="mt-3 max-w-2xl text-neutral-600 dark:text-neutral-400">
          Search verified inventory, compose bookings, pay deposits with Stripe, verify OTP handovers,
          and run Gemini-powered rider matching plus AI support.
        </p>
      </header>

      {msg && (
        <div className="rounded-2xl border border-[var(--brand)]/35 bg-[var(--brand)]/10 px-5 py-4 text-sm font-bold text-[#0a0a0b] dark:text-[var(--brand)]">
          {msg}
        </div>
      )}

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">
          Smart discovery
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="dash-input w-full"
          />
          <input
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="Type e.g. bike"
            className="dash-input w-full"
          />
          <input
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value)}
            placeholder="Min price"
            className="dash-input w-full"
          />
          <input
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            placeholder="Max price"
            className="dash-input w-full"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="dash-input w-full"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price low</option>
            <option value="price_desc">Price high</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => void loadVehicles()}
          className="primary-button mt-4"
        >
          Search marketplace
        </button>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {vehicles.map((v) => (
            <article
              key={v._id}
              className="rounded-2xl border border-black/[0.06] bg-neutral-50/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
            >
              <p className="font-black text-[#0a0a0b] dark:text-white">
                {v.brandModel}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {v.type} · {v.location}
              </p>
              <p className="mt-2 font-bold text-emerald-700 dark:text-[var(--brand)]">
                {v.priceLabel ??
                  `${v.priceAmount ?? "-"} / ${v.priceUnit ?? ""}`}{" "}
                · {v.verificationStatus}
              </p>
              <button
                type="button"
                className="secondary-button mt-3 text-xs"
                onClick={() => setVehicleId(v._id)}
              >
                Use vehicle ID
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">
          Booking composer
        </h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={submitBooking}>
          <input
            required
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            placeholder="Vehicle MongoDB id"
            className="dash-input w-full"
          />
          <input
            required
            value={pickupLocation}
            onChange={(e) => setPickupLocation(e.target.value)}
            placeholder="Pickup location"
            className="dash-input w-full"
          />
          <input
            required
            value={deliveryLocation}
            onChange={(e) => setDeliveryLocation(e.target.value)}
            placeholder="Delivery location"
            className="dash-input w-full"
          />
          <input
            required
            value={rentalDuration}
            onChange={(e) => setRentalDuration(e.target.value)}
            placeholder="Duration e.g. 4 hours"
            className="dash-input w-full"
          />
          <input
            value={pickupLat}
            onChange={(e) => setPickupLat(e.target.value)}
            placeholder="Pickup latitude (optional)"
            className="dash-input w-full"
          />
          <input
            value={pickupLng}
            onChange={(e) => setPickupLng(e.target.value)}
            placeholder="Pickup longitude (optional)"
            className="dash-input w-full"
          />
          <button type="submit" className="primary-button md:col-span-2">
            Submit booking
          </button>
        </form>
      </section>

      <section id="history" className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">
          Booking intelligence & payments
        </h2>
        <div className="mt-4 space-y-6">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="rounded-2xl border border-black/[0.06] bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-black text-[#0a0a0b] dark:text-white">
                    {b.vehicle?.brandModel ?? "Vehicle"}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {b._id} · {b.status} · payment {b.paymentStatus}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full bg-[#0a0a0b] px-3 py-1.5 text-xs font-black text-white dark:bg-[var(--brand)] dark:text-[#0a0a0b]"
                    onClick={() => void payDeposit(b._id)}
                  >
                    Pay deposit
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-bold dark:border-white/15 dark:bg-transparent"
                    onClick={() => void runMatchAi(b._id)}
                  >
                    AI rider match
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-[var(--brand)]/50 bg-[var(--brand)]/10 px-3 py-1.5 text-xs font-black text-[#0a0a0b] dark:text-[var(--brand)]"
                    onClick={() => setTrackBookingId(b._id)}
                  >
                    Live GPS view
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <input
                  placeholder="Enter OTP at handover"
                  className="dash-input w-full"
                  id={`otp-${b._id}`}
                />
                <button
                  type="button"
                  className="secondary-button text-xs"
                  onClick={() => {
                    const el = document.getElementById(
                      `otp-${b._id}`,
                    ) as HTMLInputElement | null;
                    if (el?.value) void verifyOtp(b._id, el.value);
                  }}
                >
                  Verify OTP
                </button>
              </div>
              {tracked && trackBookingId === b._id && (
                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  <div className="text-xs text-neutral-500">
                    <p>
                      Rider coords: {tracked.riderCurrentLat ?? "—"},{" "}
                      {tracked.riderCurrentLng ?? "—"}
                    </p>
                    <p>ETA minutes: {tracked.etaMinutes ?? "—"}</p>
                  </div>
                  {mapSrc && (
                    <iframe
                      title="map"
                      className="h-48 w-full rounded-2xl border border-black/[0.06] dark:border-white/10"
                      src={mapSrc}
                      loading="lazy"
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="support" className="command-panel">
        <h2 className="text-xl font-black text-[#0a0a0b] dark:text-white">
          Gemini customer intelligence
        </h2>
        <form className="mt-4 flex flex-col gap-3" onSubmit={sendChat}>
          <textarea
            value={chatQuestion}
            onChange={(e) => setChatQuestion(e.target.value)}
            className="dash-input min-h-28 w-full rounded-2xl px-4 py-3"
            placeholder="Ask about policies, payments, booking states..."
          />
          <button type="submit" className="primary-button w-fit">
            Ask AI agent
          </button>
        </form>
        {chatReply && (
          <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-black/[0.06] bg-[#0a0a0b] p-4 text-xs text-[var(--brand)] dark:border-white/10">
            {chatReply}
          </pre>
        )}
      </section>
    </div>
  );
}

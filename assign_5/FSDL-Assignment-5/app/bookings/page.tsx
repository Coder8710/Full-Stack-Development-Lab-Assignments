"use client";

import { useEffect, useState } from "react";

interface Booking {
  _id: string;
  from: string;
  to: string;
  date: string;
  passengers: number;
  travelClass: string;
  status: string;
  bookingRef: string;
  createdAt: string;
}

interface User {
  name: string;
  email: string;
}

export default function BookingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState({
    from: "",
    to: "",
    date: "",
    passengers: "1",
    travelClass: "Economy",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) {
          window.location.href = "/auth/signin";
        } else {
          setUser(d.user);
        }
      });
    fetchHistory();
  }, []);

  async function fetchHistory() {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings);
      }
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Booking failed");
      } else {
        setMessage(`Booking confirmed! Ref: ${data.booking.bookingRef}`);
        setForm({ from: "", to: "", date: "", passengers: "1", travelClass: "Economy" });
        fetchHistory();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignout() {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.href = "/auth/signin";
  }

  return (
    <div className="min-h-screen bg-sky-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✈️</span>
          <span className="font-bold text-xl text-sky-700">TravelBook</span>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <span className="text-sm text-zinc-600">
              Hello, <span className="font-semibold text-sky-700">{user.name}</span>
            </span>
          )}
          <button
            onClick={handleSignout}
            className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
          >
            Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Booking Form */}
        <section className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-sky-700 mb-4">Book a Ticket</h2>

          {message && (
            <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-2 text-sm mb-4">
              {message}
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-2 text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleBook} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">From</label>
              <input
                type="text"
                required
                placeholder="e.g. Delhi"
                value={form.from}
                onChange={(e) => setForm({ ...form, from: e.target.value })}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">To</label>
              <input
                type="text"
                required
                placeholder="e.g. Mumbai"
                value={form.to}
                onChange={(e) => setForm({ ...form, to: e.target.value })}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Travel Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Passengers</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={form.passengers}
                onChange={(e) => setForm({ ...form, passengers: e.target.value })}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 mb-1">Travel Class</label>
              <select
                value={form.travelClass}
                onChange={(e) => setForm({ ...form, travelClass: e.target.value })}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <option>Economy</option>
                <option>Business</option>
                <option>First Class</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors"
              >
                {loading ? "Booking…" : "Book Ticket"}
              </button>
            </div>
          </form>
        </section>

        {/* Booking History */}
        <section className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-sky-700 mb-4">My Booking History</h2>

          {historyLoading ? (
            <p className="text-zinc-400 text-sm">Loading history…</p>
          ) : bookings.length === 0 ? (
            <p className="text-zinc-400 text-sm">No bookings yet. Book your first ticket above!</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b._id}
                  className="border border-zinc-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-sky-50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-zinc-800">
                        {b.from} → {b.to}
                      </span>
                      <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">
                        {b.travelClass}
                      </span>
                    </div>
                    <div className="text-sm text-zinc-500 mt-0.5">
                      {new Date(b.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      &middot; {b.passengers} passenger{b.passengers > 1 ? "s" : ""}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        b.status === "Confirmed"
                          ? "bg-green-100 text-green-700"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-xs text-zinc-400">{b.bookingRef}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

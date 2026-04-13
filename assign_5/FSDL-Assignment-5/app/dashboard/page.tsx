"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import { StatCardSkeleton, TableSkeleton } from "../components/Skeleton";

interface DashboardStats {
  totalBookings: number;
  upcomingTrips: number;
  pastTrips: number;
  totalPassengers: number;
}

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

interface Suggestion {
  destination: string;
  reason: string;
  type: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [dashRes, suggRes] = await Promise.all([
          fetch("/api/dashboard"),
          fetch("/api/suggestions"),
        ]);

        if (!dashRes.ok) throw new Error("Failed to load dashboard");

        const dashData = await dashRes.json();
        setStats(dashData.stats);
        setRecentBookings(dashData.recentBookings);

        if (suggRes.ok) {
          const suggData = await suggRes.json();
          setSuggestions(suggData.suggestions);
        }
      } catch {
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <>
      <Sidebar active="/dashboard" />
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            Welcome back! Here&apos;s your travel overview.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : stats ? (
            <>
              <StatCard
                title="Total Bookings"
                value={stats.totalBookings}
                color="bg-sky-100 dark:bg-sky-900/40"
                icon={
                  <svg className="w-6 h-6 text-sky-600 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                }
              />
              <StatCard
                title="Upcoming Trips"
                value={stats.upcomingTrips}
                color="bg-green-100 dark:bg-green-900/40"
                icon={
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                }
              />
              <StatCard
                title="Past Trips"
                value={stats.pastTrips}
                color="bg-amber-100 dark:bg-amber-900/40"
                icon={
                  <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />
              <StatCard
                title="Total Passengers"
                value={stats.totalPassengers}
                color="bg-purple-100 dark:bg-purple-900/40"
                icon={
                  <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                }
              />
            </>
          ) : null}
        </div>

        {/* Recent Bookings + Suggestions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Bookings */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-800 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
              Recent Bookings
            </h2>
            {loading ? (
              <TableSkeleton rows={5} />
            ) : recentBookings.length === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-500 text-sm">
                No bookings yet.{" "}
                <a href="/bookings" className="text-sky-600 dark:text-sky-400 hover:underline">
                  Book your first trip!
                </a>
              </p>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm">
                          {b.from} → {b.to}
                        </span>
                        <span className="text-xs bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-400 px-2 py-0.5 rounded-full">
                          {b.travelClass}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                        {new Date(b.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {b.passengers} passenger{b.passengers > 1 ? "s" : ""} · {b.bookingRef}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        b.status === "Confirmed"
                          ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"
                          : b.status === "Cancelled"
                          ? "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400"
                          : "bg-zinc-100 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Suggestions */}
          <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM4 11a1 1 0 100-2H3a1 1 0 000 2h1zM10 18a1 1 0 001-1v-1a1 1 0 10-2 0v1a1 1 0 001 1z" />
              </svg>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
                AI Suggestions
              </h2>
            </div>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-700 rounded mb-2" />
                    <div className="h-3 w-full bg-zinc-200 dark:bg-zinc-700 rounded" />
                  </div>
                ))}
              </div>
            ) : suggestions.length === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-500 text-sm">
                Book more trips to get personalized suggestions!
              </p>
            ) : (
              <div className="space-y-3">
                {suggestions.map((s, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl border border-zinc-100 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {s.type === "similar" ? "🗺️" : s.type === "upgrade" ? "⭐" : "🔥"}
                      </span>
                      <span className="font-medium text-zinc-800 dark:text-zinc-200 text-sm">
                        {s.destination}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{s.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

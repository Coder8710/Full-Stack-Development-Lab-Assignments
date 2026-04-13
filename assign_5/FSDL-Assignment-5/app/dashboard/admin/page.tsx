"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { TableSkeleton } from "../../components/Skeleton";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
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
  userName: string;
  userEmail: string;
  createdAt: string;
}

interface AdminAnalytics {
  totalUsers: number;
  totalBookings: number;
}

type Tab = "users" | "bookings" | "analytics";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("users");
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [usersRes, bookingsRes, analyticsRes] = await Promise.all([
          fetch("/api/admin/users"),
          fetch("/api/admin/bookings"),
          fetch("/api/admin/analytics"),
        ]);

        if (usersRes.status === 403 || bookingsRes.status === 403) {
          setError("Admin access required");
          setLoading(false);
          return;
        }

        const usersData = await usersRes.json();
        const bookingsData = await bookingsRes.json();
        const analyticsData = await analyticsRes.json();

        setUsers(usersData.users || []);
        setBookings(bookingsData.bookings || []);
        setAnalytics({
          totalUsers: analyticsData.totalUsers || 0,
          totalBookings: analyticsData.totalBookings || 0,
        });
      } catch {
        setError("Failed to load admin data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function deleteUser(id: string) {
    if (!confirm("Delete this user and all their bookings?")) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setBookings((prev) => prev.filter((b) => b._id !== id));
    }
  }

  async function deleteBooking(id: string) {
    if (!confirm("Delete this booking?")) return;
    const res = await fetch(`/api/admin/bookings?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b._id !== id));
    }
  }

  return (
    <>
      <Sidebar active="/dashboard/admin" />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Admin Panel</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            Manage users, bookings, and view platform analytics.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {/* Stats */}
        {!loading && analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-sm p-5">
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Users</p>
              <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">
                {analytics.totalUsers}
              </p>
            </div>
            <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-sm p-5">
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Total Bookings
              </p>
              <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">
                {analytics.totalBookings}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg p-1 w-fit">
          {(["users", "bookings"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize ${
                tab === t
                  ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Users Table */}
        {tab === "users" && (
          <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-6">
                <TableSkeleton />
              </div>
            ) : users.length === 0 ? (
              <p className="p-8 text-center text-zinc-400 dark:text-zinc-500 text-sm">
                No users found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {["Name", "Email", "Role", "Joined", "Actions"].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700">
                    {users.map((u) => (
                      <tr
                        key={u._id}
                        className="hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {u.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {u.email}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              u.role === "admin"
                                ? "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400"
                                : "bg-zinc-100 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400"
                            }`}
                          >
                            {u.role || "user"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>
                        <td className="px-4 py-3">
                          {u.role !== "admin" && (
                            <button
                              onClick={() => deleteUser(u._id)}
                              className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 font-medium"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Bookings Table */}
        {tab === "bookings" && (
          <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-6">
                <TableSkeleton rows={8} />
              </div>
            ) : bookings.length === 0 ? (
              <p className="p-8 text-center text-zinc-400 dark:text-zinc-500 text-sm">
                No bookings found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {["User", "Route", "Date", "Class", "Status", "Actions"].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-700">
                    {bookings.map((b) => (
                      <tr
                        key={b._id}
                        className="hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {b.userName || b.userEmail}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {b.from} → {b.to}
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {new Date(b.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-400 px-2 py-0.5 rounded-full">
                            {b.travelClass}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              b.status === "Confirmed"
                                ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"
                                : "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteBooking(b._id)}
                            className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

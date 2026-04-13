"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import Sidebar from "../../components/Sidebar";
import ChartCard from "../../components/ChartCard";
import { ChartSkeleton } from "../../components/Skeleton";

interface MonthlyData {
  month: string;
  count: number;
}

interface RouteData {
  route: string;
  count: number;
}

interface ClassData {
  class: string;
  count: number;
}

const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function AnalyticsPage() {
  const [monthly, setMonthly] = useState<MonthlyData[]>([]);
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then((d) => {
        setMonthly(d.monthlyBookings || []);
        setRoutes(d.routeFrequency || []);
        setClasses(d.classDistribution || []);
      })
      .catch(() => setError("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Sidebar active="/dashboard/analytics" />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Analytics</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
            Insights into your travel patterns.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bookings per Month */}
          {loading ? (
            <ChartSkeleton />
          ) : (
            <ChartCard title="Bookings per Month">
              {monthly.length === 0 ? (
                <p className="text-zinc-400 dark:text-zinc-500 text-sm py-8 text-center">
                  No data yet
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={monthly}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      className="dark:stroke-zinc-700"
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      className="dark:fill-zinc-400"
                    />
                    <YAxis tick={{ fontSize: 12 }} className="dark:fill-zinc-400" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          )}

          {/* Class Distribution */}
          {loading ? (
            <ChartSkeleton />
          ) : (
            <ChartCard title="Class Distribution">
              {classes.length === 0 ? (
                <p className="text-zinc-400 dark:text-zinc-500 text-sm py-8 text-center">
                  No data yet
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={classes}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="count"
                      nameKey="class"
                      label={({ name, value }: { name?: string; value?: number }) => `${name || ""}: ${value || 0}`}
                    >
                      {classes.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          )}
        </div>

        {/* Top Routes */}
        {loading ? (
          <ChartSkeleton />
        ) : (
          <ChartCard title="Most Frequent Routes">
            {routes.length === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-500 text-sm py-8 text-center">
                No data yet
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={routes} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e5e7eb"
                  />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    dataKey="route"
                    type="category"
                    width={150}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        )}
      </div>
    </>
  );
}

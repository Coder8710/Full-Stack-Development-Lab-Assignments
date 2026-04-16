import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  CalendarCheck,
  Users,
  UserCheck,
  TrendingUp,
  XCircle,
  CheckCircle,
  Hourglass,
  BarChart3
} from "lucide-react";

function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, perfData] = await Promise.all([
          api.admin.getStats(),
          api.admin.getDoctorPerformance()
        ]);
        setStats(statsData);
        setPerformance(perfData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === "admin") {
      fetchData();
    }
  }, [user]);

  if (user?.role !== "admin") {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800">Access Denied</h2>
        <p className="text-slate-500 mt-2">Admin access required to view this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="text-slate-500 mt-2">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">{error}</div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Appointments", value: stats?.totalAppointments || 0, icon: CalendarCheck, color: "bg-blue-500" },
    { label: "Today's Appointments", value: stats?.todayAppointments || 0, icon: TrendingUp, color: "bg-green-500" },
    { label: "Total Doctors", value: stats?.totalDoctors || 0, icon: UserCheck, color: "bg-purple-500" },
    { label: "Total Patients", value: stats?.totalPatients || 0, icon: Users, color: "bg-orange-500" }
  ];

  const statusCards = [
    { label: "Pending", value: stats?.pendingAppointments || 0, icon: Hourglass, color: "text-amber-600 bg-amber-50" },
    { label: "Confirmed", value: stats?.confirmedAppointments || 0, icon: CheckCircle, color: "text-blue-600 bg-blue-50" },
    { label: "Completed", value: stats?.completedAppointments || 0, icon: CheckCircle, color: "text-green-600 bg-green-50" },
    { label: "Cancelled", value: stats?.cancelledAppointments || 0, icon: XCircle, color: "text-red-600 bg-red-50" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-blue-600" />
          Admin Dashboard
        </h1>
        <p className="text-slate-500 mt-1">Overview of appointments and doctor performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-sm text-slate-500">{card.label}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statusCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="bg-white rounded-xl shadow-sm p-4"
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">{card.value}</p>
                  <p className="text-xs text-slate-500">{card.label}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {stats?.last7Days && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white rounded-xl shadow-sm p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Last 7 Days</h3>
          <div className="flex items-end gap-2 h-32">
            {stats.last7Days.map((day) => {
              const maxCount = Math.max(...stats.last7Days.map((d) => d.count), 1);
              const height = (day.count / maxCount) * 100;
              const dateLabel = new Date(day.date).toLocaleDateString("en-IN", { weekday: "short" });

              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-medium text-slate-600">{day.count}</span>
                  <div
                    className="w-full bg-blue-500 rounded-t-lg transition-all"
                    style={{ height: `${Math.max(height, 4)}%` }}
                  ></div>
                  <span className="text-xs text-slate-500">{dateLabel}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="bg-white rounded-xl shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Doctor Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Doctor</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Specialization</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Total</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Completed</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Upcoming</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Cancelled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {performance.map((doc) => (
                <tr key={doc.doctorId} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">{doc.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{doc.specialization}</td>
                  <td className="px-6 py-4 text-sm text-center font-semibold text-slate-700">{doc.totalAppointments}</td>
                  <td className="px-6 py-4 text-sm text-center text-green-600 font-medium">{doc.completed}</td>
                  <td className="px-6 py-4 text-sm text-center text-blue-600 font-medium">{doc.upcoming}</td>
                  <td className="px-6 py-4 text-sm text-center text-red-600 font-medium">{doc.cancelled}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

export default AdminDashboard;

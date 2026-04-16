import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "../services/api";
import {
  Activity, Calendar, Users, TrendingUp, Clock, Star, CheckCircle,
  XCircle, Hourglass, BarChart3, ArrowUpRight, ArrowDownRight,
  User, Mail, FileText, Stethoscope
} from "lucide-react";

function DoctorDashboard({ doctorId, onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30");
  const [allDoctors, setAllDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(doctorId || "");

  useEffect(() => {
    api.getDoctors().then(setAllDoctors).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedDoctor) return;
    setLoading(true);
    api.getDoctorStats(selectedDoctor, period)
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedDoctor, period]);

  if (!selectedDoctor && allDoctors.length > 0 && !loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-blue-600" /> Doctor Analytics
        </h1>
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">Select a Doctor</h3>
          <p className="text-sm text-slate-500 mb-4">Choose a doctor to view their appointment analytics</p>
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white min-w-[280px]"
          >
            <option value="">Choose a doctor</option>
            {allDoctors.map((d) => (
              <option key={d._id} value={d._id}>{d.name} - {d.specialization}</option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="text-slate-500 mt-2">Loading analytics...</p>
      </div>
    );
  }

  const { overview, dailyData, slotPopularity, monthWise, recentPatients, reviews, rating } = stats;

  const maxDaily = Math.max(...dailyData.map((d) => d.count), 1);
  const maxSlot = Math.max(...slotPopularity.map((s) => s.count), 1);

  const periodLabel = period === "7" ? "Last 7 Days" : period === "30" ? "Last 30 Days" : "Last 90 Days";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-blue-600" /> Doctor Analytics
          </h1>
          <p className="text-slate-500 mt-1">{stats.doctor.name} - {stats.doctor.specialization}</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {allDoctors.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="7">7 Days</option>
            <option value="30">30 Days</option>
            <option value="90">90 Days</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Appointments",
            value: overview.totalAppointments,
            icon: Calendar,
            color: "bg-blue-500",
            sub: `+${overview.periodAppointments} in ${periodLabel}`
          },
          {
            label: "Completed",
            value: overview.completedCount,
            icon: CheckCircle,
            color: "bg-green-500",
            sub: `${overview.completionRate}% completion rate`
          },
          {
            label: "Cancelled",
            value: overview.cancelledCount,
            icon: XCircle,
            color: "bg-red-500",
            sub: `${overview.cancellationRate}% cancellation rate`
          },
          {
            label: "Rating",
            value: rating.avg,
            icon: Star,
            color: "bg-amber-500",
            sub: `${rating.total} reviews`
          }
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-xl shadow-sm p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Upcoming (Confirmed)", value: overview.confirmedCount, color: "text-blue-600 bg-blue-50" },
          { label: "Pending", value: overview.pendingCount, color: "text-amber-600 bg-amber-50" },
          { label: "Busiest Day", value: overview.busiestDayCount > 0 ? `${overview.busiestDay} (${overview.busiestDayCount})` : "-", color: "text-purple-600 bg-purple-50" },
          { label: "Peak Slot", value: overview.peakSlotCount > 0 ? `${overview.peakSlot} (${overview.peakSlotCount})` : "-", color: "text-teal-600 bg-teal-50" }
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="bg-white rounded-xl shadow-sm p-4"
          >
            <p className={`text-lg font-bold ${card.color.split(" ")[0]}`}>{card.value}</p>
            <p className="text-xs text-slate-500 mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-xl shadow-sm p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          Appointments Over Time ({periodLabel})
        </h3>
        {dailyData.length > 0 ? (
          <div className="flex items-end gap-1 h-40 overflow-x-auto pb-2">
            {dailyData.map((day) => {
              const height = maxDaily > 0 ? (day.count / maxDaily) * 100 : 0;
              const dateLabel = new Date(day.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short"
              });
              return (
                <div key={day.date} className="flex flex-col items-center gap-1 min-w-[30px] flex-1">
                  <span className="text-[10px] font-medium text-slate-600">{day.count || ""}</span>
                  <div
                    className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all hover:from-blue-600 hover:to-blue-500"
                    style={{ height: `${Math.max(height, 2)}%` }}
                    title={`${day.date}: ${day.count} appointments`}
                  ></div>
                  <span className="text-[9px] text-slate-400 whitespace-nowrap">{dateLabel}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500 text-center py-8">No data for this period</p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-xl shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-600" />
            Slot Popularity
          </h3>
          {slotPopularity.length > 0 ? (
            <div className="space-y-3">
              {slotPopularity.slice(0, 8).map((slot) => {
                const pct = maxSlot > 0 ? (slot.count / maxSlot) * 100 : 0;
                return (
                  <div key={slot._id} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-700 w-14">{slot._id}</span>
                    <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-end pr-2"
                      >
                        {pct > 15 && <span className="text-[10px] text-white font-medium">{slot.count}</span>}
                      </motion.div>
                    </div>
                    <span className="text-xs text-slate-500 w-8 text-right">{slot.count}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-8">No booking data yet</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white rounded-xl shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-green-600" />
            Monthly Trend
          </h3>
          {monthWise.length > 0 ? (
            <div className="flex items-end gap-3 h-40">
              {monthWise.map((m) => {
                const maxMonth = Math.max(...monthWise.map((x) => x.count), 1);
                const height = (m.count / maxMonth) * 100;
                const monthLabel = new Date(m._id + "-01").toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
                return (
                  <div key={m._id} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-medium text-slate-600">{m.count}</span>
                    <div
                      className="w-full bg-gradient-to-t from-green-500 to-emerald-400 rounded-t-lg"
                      style={{ height: `${Math.max(height, 5)}%` }}
                    ></div>
                    <span className="text-[10px] text-slate-500">{monthLabel}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-8">No monthly data yet</p>
          )}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-white rounded-xl shadow-sm overflow-hidden mb-6"
      >
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Recent Patients
          </h3>
        </div>
        {recentPatients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Patient</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Date</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Slot</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Reason</th>
                  <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPatients.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700">{p.patientName}</p>
                          <p className="text-xs text-slate-400">{p.patientEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">{p.date}</td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-700">{p.slot}</td>
                    <td className="px-6 py-3 text-sm text-slate-500">{p.reason || "-"}</td>
                    <td className="px-6 py-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.status === "completed" ? "bg-green-100 text-green-700" :
                        p.status === "confirmed" ? "bg-blue-100 text-blue-700" :
                        p.status === "pending" ? "bg-amber-100 text-amber-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500 text-center py-8">No patients yet</p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="bg-white rounded-xl shadow-sm p-6"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500" />
          Recent Reviews
        </h3>
        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="border-b border-slate-100 pb-4 last:border-none">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">
                    {review.user?.name?.[0] || "U"}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{review.user?.name || "Anonymous"}</span>
                  <div className="flex gap-0.5 ml-auto">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`} />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="text-sm text-slate-600 mt-1">{review.comment}</p>}
                <p className="text-xs text-slate-400 mt-1">{new Date(review.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 text-center py-4">No reviews yet</p>
        )}
      </motion.div>
    </div>
  );
}

export default DoctorDashboard;

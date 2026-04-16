import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, User, Mail, FileText, CheckCircle, XCircle, AlertCircle, Hourglass, CalendarSync, Calendar, ChevronDown } from "lucide-react";
import { api } from "../services/api";

const statusConfig = {
  pending: { color: "bg-amber-50 text-amber-700 border-amber-200", icon: Hourglass, label: "Pending", dot: "bg-amber-400" },
  confirmed: { color: "bg-blue-50 text-blue-700 border-blue-200", icon: CheckCircle, label: "Confirmed", dot: "bg-blue-400" },
  completed: { color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle, label: "Completed", dot: "bg-emerald-400" },
  cancelled: { color: "bg-red-50 text-red-700 border-red-200", icon: XCircle, label: "Cancelled", dot: "bg-red-400" }
};

function AppointmentList({ appointments, onCancel, onReschedule, showStatus = true }) {
  const [rescheduling, setRescheduling] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  const startReschedule = async (appointment) => {
    setRescheduling(appointment._id);
    setNewDate("");
    setNewSlot("");
    setAvailableSlots([]);
  };

  const handleDateChange = async (date) => {
    setNewDate(date);
    setNewSlot("");
    if (!date || !rescheduling) return;

    const appointment = appointments.find((a) => a._id === rescheduling);
    if (!appointment?.doctor) return;

    setLoading(true);
    try {
      const data = await api.getDoctorSlots(appointment.doctor._id, date);
      setAvailableSlots(data.slots.filter((s) => s.available).map((s) => s.time));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async () => {
    if (!newDate || !newSlot || !rescheduling) return;
    setLoading(true);
    try {
      await api.rescheduleAppointment(rescheduling, { date: newDate, slot: newSlot });
      setRescheduling(null);
      if (onReschedule) onReschedule();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-12 text-center border border-slate-100">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-slate-300" />
        </div>
        <p className="text-slate-500 font-medium">No appointments found</p>
        <p className="text-sm text-slate-400 mt-1">Book your first appointment to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {appointments.map((item, index) => {
        const status = statusConfig[item.status] || statusConfig.pending;
        const StatusIcon = status.icon;
        const canModify = item.status !== "cancelled" && item.status !== "completed";

        return (
          <motion.div
            key={item._id}
            initial={{ opacity: 0, x: -20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: index * 0.05, type: "spring", stiffness: 200 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-lg">{item.slot}</span>
                        <span className="text-sm text-slate-400">•</span>
                        <span className="text-sm text-slate-500">{item.date}</span>
                      </div>
                      {showStatus && (
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${status.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`}></span>
                          {status.label}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="ml-13 space-y-2 pl-1">
                    {item.doctor && (
                      <p className="text-sm text-slate-700 font-semibold flex items-center gap-2">
                        <span className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 text-xs font-bold">
                          {item.doctor.name[0]}
                        </span>
                        {item.doctor.name}
                        <span className="text-slate-400 font-normal">({item.doctor.specialization})</span>
                      </p>
                    )}
                    <p className="text-sm text-slate-600 flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {item.patientName}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {item.patientEmail}
                    </p>
                    {item.reason && (
                      <p className="text-xs text-slate-400 flex items-center gap-2">
                        <FileText className="w-3 h-3" />
                        {item.reason}
                      </p>
                    )}
                  </div>
                </div>

                {canModify && (
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => startReschedule(item)}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-50 text-blue-600 text-sm font-semibold rounded-xl hover:bg-blue-100 cursor-pointer border border-blue-100 transition-all"
                    >
                      <CalendarSync className="w-4 h-4" />
                      Reschedule
                    </motion.button>
                    {onCancel && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onCancel(item._id)}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-red-50 text-red-600 text-sm font-semibold rounded-xl hover:bg-red-100 cursor-pointer border border-red-100 transition-all"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </motion.button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <AnimatePresence>
              {rescheduling === item._id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-slate-100 bg-gradient-to-r from-blue-50/50 to-cyan-50/50 p-5"
                >
                  <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <CalendarSync className="w-4 h-4 text-blue-500" />
                    Reschedule Appointment
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                    <div className="flex-1 w-full">
                      <label className="text-xs text-slate-500 mb-1.5 block font-medium">New Date</label>
                      <input
                        type="date"
                        value={newDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 bg-white"
                      />
                    </div>
                    <div className="flex-1 w-full">
                      <label className="text-xs text-slate-500 mb-1.5 block font-medium">New Time</label>
                      <select
                        value={newSlot}
                        onChange={(e) => setNewSlot(e.target.value)}
                        disabled={!newDate || loading}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-50 bg-white"
                      >
                        <option value="">{loading ? "Loading..." : "Select time"}</option>
                        {availableSlots.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleReschedule}
                        disabled={!newDate || !newSlot || loading}
                        className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 cursor-pointer border-none shadow-md shadow-blue-500/20 transition-all"
                      >
                        <Calendar className="w-4 h-4" /> Confirm
                      </motion.button>
                      <button
                        onClick={() => setRescheduling(null)}
                        className="px-5 py-2.5 bg-white text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 cursor-pointer border border-slate-200 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

export default AppointmentList;

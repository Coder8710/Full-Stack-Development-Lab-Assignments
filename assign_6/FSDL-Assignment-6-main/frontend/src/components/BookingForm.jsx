import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Calendar, Clock, User, Mail, FileText, CheckCircle, Sparkles, ArrowRight } from "lucide-react";

function BookingForm({ selectedDoctorId, selectedDate, selectedSlot, doctorInfo, onBook }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    patientName: user?.name || "",
    patientEmail: user?.email || "",
    reason: "General Checkup"
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId || !selectedDate || !selectedSlot) return;

    setSubmitting(true);
    const ok = await onBook({
      ...form,
      doctor: selectedDoctorId,
      date: selectedDate,
      slot: selectedSlot,
      userId: user?._id || null
    });

    if (ok) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setForm((prev) => ({ ...prev, reason: "General Checkup" }));
    }
    setSubmitting(false);
  };

  const canBook = selectedDoctorId && selectedDate && selectedSlot;
  const progress = [selectedDoctorId, selectedDate, selectedSlot].filter(Boolean).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm p-6 border border-slate-100"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
          <CheckCircle className="w-4 h-4 text-white" />
        </div>
        Book Appointment
      </h3>

      <div className="mb-5">
        <div className="flex items-center gap-1.5 mb-2">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex-1 flex items-center gap-1.5">
              <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                step <= progress ? "bg-gradient-to-r from-blue-500 to-cyan-500" : "bg-slate-100"
              }`}></div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 text-center">
          {progress === 0 && "Select a doctor to start"}
          {progress === 1 && "Choose a date"}
          {progress === 2 && "Pick a time slot"}
          {progress === 3 && "Ready to book!"}
        </p>
      </div>

      {canBook && doctorInfo && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-5 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">
              {doctorInfo.name.split(" ").slice(-1)[0][0]}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">{doctorInfo.name}</p>
              <p className="text-xs text-blue-600">{doctorInfo.specialization}</p>
            </div>
          </div>
          <div className="flex gap-3 mt-3">
            <span className="flex items-center gap-1.5 text-xs bg-white/80 px-2.5 py-1.5 rounded-lg text-slate-600">
              <Calendar className="w-3 h-3 text-blue-500" />
              {selectedDate}
            </span>
            <span className="flex items-center gap-1.5 text-xs bg-white/80 px-2.5 py-1.5 rounded-lg text-slate-600">
              <Clock className="w-3 h-3 text-emerald-500" />
              {selectedSlot}
            </span>
          </div>
        </motion.div>
      )}

      {success && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-4 p-4 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <span className="font-semibold">Appointment booked! Confirmation email sent.</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="relative group">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            className="w-full pl-11 pr-4 py-3 border border-slate-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-300 bg-white/80 transition-all"
            placeholder="Patient name"
            value={form.patientName}
            onChange={(e) => setForm({ ...form, patientName: e.target.value })}
            required
          />
        </div>

        <div className="relative group">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            className="w-full pl-11 pr-4 py-3 border border-slate-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-300 bg-white/80 transition-all"
            type="email"
            placeholder="Patient email"
            value={form.patientEmail}
            onChange={(e) => setForm({ ...form, patientEmail: e.target.value })}
            required
          />
        </div>

        <div className="relative group">
          <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            className="w-full pl-11 pr-4 py-3 border border-slate-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-300 bg-white/80 transition-all"
            placeholder="Reason for visit"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
        </div>

        <motion.button
          whileHover={canBook ? { scale: 1.02, y: -1 } : {}}
          whileTap={canBook ? { scale: 0.98 } : {}}
          type="submit"
          disabled={!canBook || submitting}
          className={`w-full py-3.5 rounded-xl font-semibold text-sm cursor-pointer border-none transition-all flex items-center justify-center gap-2 ${
            canBook
              ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
          }`}
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Booking...
            </>
          ) : canBook ? (
            <>
              Confirm Booking
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            "Select a slot first"
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}

export default BookingForm;

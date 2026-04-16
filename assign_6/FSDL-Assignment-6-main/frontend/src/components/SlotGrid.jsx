import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../services/api";
import { Sparkles, Clock, Zap } from "lucide-react";

function SlotGrid({ doctorId, date, selectedSlot, onSlotChange }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);

  useEffect(() => {
    if (!doctorId || !date) return;

    const fetchSlots = async () => {
      setLoading(true);
      try {
        const data = await api.getDoctorSlots(doctorId, date);
        setSlots(data.slots);
      } catch (error) {
        console.error("Failed to fetch slots:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [doctorId, date]);

  const handleSuggest = async () => {
    if (!doctorId || !date) return;
    setLoadingSuggestion(true);
    try {
      const data = await api.getSuggestedSlot(doctorId, date);
      if (data.suggested) {
        setSuggestion(data.suggested);
        onSlotChange(data.suggested);
      }
    } catch (error) {
      console.error("Failed to get suggestion:", error);
    } finally {
      setLoadingSuggestion(false);
    }
  };

  if (!doctorId) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-8 text-center border border-slate-100">
        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-400 font-medium">Select a doctor to view available time slots</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-8 text-center border border-slate-100">
        <div className="relative w-10 h-10 mx-auto mb-3">
          <div className="absolute inset-0 border-3 border-blue-200 rounded-full"></div>
          <div className="absolute inset-0 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-sm text-slate-400">Finding available slots...</p>
      </div>
    );
  }

  const availableCount = slots.filter((s) => s.available).length;
  const bookedCount = slots.length - availableCount;

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm p-5 border border-slate-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-500" />
            Time Slots
          </h3>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="flex items-center gap-1 text-xs">
              <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
              <span className="text-slate-500">{availableCount} available</span>
            </span>
            <span className="flex items-center gap-1 text-xs">
              <span className="w-2 h-2 bg-rose-400 rounded-full"></span>
              <span className="text-slate-500">{bookedCount} booked</span>
            </span>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSuggest}
          disabled={loadingSuggestion || availableCount === 0}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-semibold rounded-xl hover:from-purple-600 hover:to-blue-600 disabled:opacity-40 cursor-pointer border-none transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {loadingSuggestion ? "Thinking..." : "AI Suggest"}
        </motion.button>
      </div>

      <AnimatePresence>
        {suggestion && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200/60 rounded-xl text-xs text-purple-700 flex items-center gap-2"
          >
            <Zap className="w-4 h-4 text-purple-500 shrink-0" />
            <span>Best time: <strong>{suggestion}</strong> — least crowded historically</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {slots.map((slot, index) => {
          const isAvailable = slot.available;
          const isSelected = slot.time === selectedSlot;
          const isSuggested = slot.time === suggestion;

          return (
            <motion.button
              key={slot.time}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03, type: "spring", stiffness: 300 }}
              whileHover={isAvailable ? { scale: 1.08, y: -2 } : {}}
              whileTap={isAvailable ? { scale: 0.95 } : {}}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onSlotChange(slot.time)}
              className={`relative py-3.5 px-2 rounded-xl text-sm font-semibold cursor-pointer border-2 transition-all duration-200 ${
                isSelected
                  ? "bg-gradient-to-br from-blue-500 to-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/30 ring-2 ring-blue-300/50"
                  : isSuggested && isAvailable
                  ? "bg-gradient-to-br from-purple-50 to-blue-50 border-purple-300 text-purple-700 shadow-md shadow-purple-200/50 ring-2 ring-purple-200/50"
                  : isAvailable
                  ? "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200/60 text-emerald-700 hover:border-emerald-400 hover:shadow-md hover:shadow-emerald-200/40"
                  : "bg-slate-50 border-slate-200/60 text-slate-400 cursor-not-allowed"
              }`}
            >
              <span className="block">{slot.time}</span>
              {!isAvailable && (
                <span className="block text-[10px] mt-0.5 opacity-60">Booked</span>
              )}
              {isSelected && (
                <motion.div
                  layoutId="selected-slot"
                  className="absolute inset-0 bg-white/10 rounded-xl"
                />
              )}
              {isSuggested && isAvailable && !isSelected && (
                <span className="absolute -top-1 -right-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default SlotGrid;

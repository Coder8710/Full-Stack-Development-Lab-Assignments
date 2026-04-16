import { useMemo } from "react";
import { motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const formatLocalDate = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const buildDays = () => {
  const dates = [];
  const base = new Date();
  for (let i = 0; i < 14; i += 1) {
    const day = new Date(base);
    day.setDate(base.getDate() + i);
    dates.push(formatLocalDate(day));
  }
  return dates;
};

function CalendarStrip({ selectedDate, onDateChange }) {
  const allDates = useMemo(buildDays, []);
  const today = formatLocalDate(new Date());

  const dayGroups = allDates.map((date) => {
    const d = new Date(date);
    return {
      date,
      dayName: d.toLocaleDateString("en-IN", { weekday: "short" }),
      dayNum: d.getDate(),
      monthName: d.toLocaleDateString("en-IN", { month: "short" }),
      isToday: date === today,
      isActive: date === selectedDate
    };
  });

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm p-5 mb-6 border border-slate-100">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-blue-500" />
        Select Date
      </h3>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200">
        {dayGroups.map((day, index) => (
          <motion.button
            key={day.date}
            initial={{ opacity: 0, y: 15, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.04, type: "spring", stiffness: 200 }}
            whileHover={{ y: -4, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => onDateChange(day.date)}
            className={`relative flex flex-col items-center min-w-[68px] py-3.5 px-3 rounded-2xl cursor-pointer border-2 transition-all duration-200 ${
              day.isActive
                ? "bg-gradient-to-br from-blue-500 to-blue-600 border-blue-500 text-white shadow-xl shadow-blue-500/30"
                : day.isToday
                ? "bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-300 text-blue-700 shadow-md shadow-blue-200/30"
                : "bg-white border-slate-200/60 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 hover:shadow-md"
            }`}
          >
            <span className={`text-[10px] font-bold uppercase tracking-wider ${day.isActive ? "text-blue-100" : day.isToday ? "text-blue-500" : "text-slate-400"}`}>
              {day.dayName}
            </span>
            <span className={`text-xl font-bold mt-0.5 ${day.isActive ? "text-white" : ""}`}>
              {day.dayNum}
            </span>
            <span className={`text-[10px] mt-0.5 ${day.isActive ? "text-blue-100" : day.isToday ? "text-blue-400" : "text-slate-400"}`}>
              {day.monthName}
            </span>
            {day.isToday && !day.isActive && (
              <motion.span
                layoutId="today-dot"
                className="absolute -bottom-0.5 w-2 h-2 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50"
              />
            )}
            {day.isActive && (
              <motion.div
                layoutId="active-date"
                className="absolute inset-0 bg-white/10 rounded-2xl"
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default CalendarStrip;

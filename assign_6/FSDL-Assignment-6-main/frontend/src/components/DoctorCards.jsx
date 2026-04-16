import { Search, Star, Clock, DollarSign, Sparkles, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

function DoctorCards({ doctors, selectedDoctorId, onSelect, searchQuery, onSearchChange, specializations, selectedSpecialization, onSpecializationChange }) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search doctors by name or specialty..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-11 pr-4 py-3 border border-slate-200/80 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-300 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all"
          />
        </div>
        <select
          value={selectedSpecialization}
          onChange={(e) => onSpecializationChange(e.target.value)}
          className="px-5 py-3 border border-slate-200/80 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all min-w-[180px] cursor-pointer"
        >
          <option value="">All Specializations</option>
          {specializations.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-lg font-medium">No doctors found</p>
            <p className="text-sm mt-1">Try adjusting your search or filter</p>
          </div>
        ) : (
          doctors.map((doctor, index) => {
            const isSelected = doctor._id === selectedDoctorId;
            const colors = [
              "from-blue-500 to-cyan-500",
              "from-purple-500 to-pink-500",
              "from-emerald-500 to-teal-500",
              "from-orange-500 to-amber-500",
              "from-rose-500 to-red-500",
              "from-indigo-500 to-blue-500"
            ];
            const color = colors[index % colors.length];

            return (
              <motion.div
                key={doctor._id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.06, type: "spring", stiffness: 200 }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelect(doctor._id)}
                className={`relative overflow-hidden cursor-pointer rounded-2xl p-5 transition-all duration-300 group ${
                  isSelected
                    ? "bg-white shadow-xl shadow-blue-500/20 ring-2 ring-blue-500"
                    : "bg-white/90 backdrop-blur-sm shadow-md hover:shadow-xl hover:shadow-slate-200/60 border border-slate-100"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="selected-doctor"
                    className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"
                  />
                )}

                <div className="absolute top-0 right-0 w-32 h-32 opacity-5 group-hover:opacity-10 transition-opacity">
                  <div className={`w-full h-full bg-gradient-to-br ${color} rounded-full blur-2xl`}></div>
                </div>

                <div className="relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                      {doctor.name.split(" ").slice(-1)[0][0]}
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-100">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span className="text-xs font-bold text-amber-700">{doctor.rating}</span>
                    </div>
                  </div>

                  <h4 className="font-bold text-slate-800 text-base mb-0.5 group-hover:text-blue-700 transition-colors">{doctor.name}</h4>
                  <p className="text-sm text-blue-600 font-semibold mb-3">{doctor.specialization}</p>

                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {doctor.experience} yrs
                    </span>
                    <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                      ₹{doctor.consultationFee}
                    </span>
                  </div>

                  <div className={`mt-4 pt-3 border-t ${isSelected ? "border-blue-100" : "border-slate-100"} flex items-center justify-between`}>
                    {isSelected ? (
                      <span className="flex items-center gap-1.5 text-xs text-blue-600 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Selected for booking
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 group-hover:text-blue-500 transition-colors">
                        Click to view & book
                      </span>
                    )}
                    <ChevronRight className={`w-4 h-4 transition-all ${isSelected ? "text-blue-500" : "text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1"}`} />
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default DoctorCards;

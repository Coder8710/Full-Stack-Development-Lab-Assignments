import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { Heart, Star, Clock, DollarSign, Trash2, Stethoscope } from "lucide-react";

function FavoritesPage({ onSelectDoctor }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.favorites
      .getAll()
      .then(setFavorites)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const removeFavorite = async (doctorId) => {
    try {
      await api.favorites.remove(doctorId);
      setFavorites(favorites.filter((d) => d._id !== doctorId));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Heart className="w-7 h-7 text-red-500" /> Favorite Doctors
      </h1>

      {favorites.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No favorite doctors yet.</p>
          <p className="text-sm text-slate-400 mt-1">Click the heart icon on a doctor's profile to save them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favorites.map((doctor, index) => (
            <motion.div
              key={doctor._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-sm p-4 flex gap-4"
            >
              <button
                onClick={() => onSelectDoctor(doctor._id)}
                className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shrink-0 border-none cursor-pointer"
              >
                {doctor.name.split(" ").slice(-1)[0][0]}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <button
                      onClick={() => onSelectDoctor(doctor._id)}
                      className="text-sm font-semibold text-slate-800 hover:text-blue-600 bg-transparent border-none cursor-pointer p-0"
                    >
                      {doctor.name}
                    </button>
                    <p className="text-xs text-blue-600">{doctor.specialization}</p>
                  </div>
                  <button
                    onClick={() => removeFavorite(doctor._id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg bg-transparent border-none cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {doctor.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {doctor.experience} yrs
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> ₹{doctor.consultationFee}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FavoritesPage;

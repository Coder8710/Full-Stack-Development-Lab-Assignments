import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import SlotGrid from "../components/SlotGrid";
import BookingForm from "../components/BookingForm";
import {
  Star, Clock, DollarSign, Heart, HeartOff, ArrowLeft,
  MapPin, Calendar, Award, MessageSquare, Trash2, Send
} from "lucide-react";

function DoctorProfilePage({ doctorId, onNavigate, onBook }) {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedSlot, setSelectedSlot] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorData, reviewsData] = await Promise.all([
          api.getDoctor(doctorId),
          api.reviews.getByDoctor(doctorId)
        ]);
        setDoctor(doctorData);
        setReviews(reviewsData.reviews);
        setReviewStats(reviewsData.stats);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [doctorId]);

  useEffect(() => {
    if (user) {
      api.favorites.check(doctorId).then((data) => setIsFavorite(data.isFavorite)).catch(() => {});
    }
  }, [user, doctorId]);

  useEffect(() => {
    if (doctorId && selectedDate) {
      api.getAppointments({ doctorId, date: selectedDate, limit: 50 })
        .then((data) => setAppointments(data.appointments))
        .catch(() => {});
      setSelectedSlot("");
    }
  }, [doctorId, selectedDate]);

  const toggleFavorite = async () => {
    if (!user) return;
    try {
      if (isFavorite) {
        await api.favorites.remove(doctorId);
        setIsFavorite(false);
      } else {
        await api.favorites.add(doctorId);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const review = await api.reviews.create({
        doctorId,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      const existingIndex = reviews.findIndex((r) => r.user._id === user._id);
      if (existingIndex >= 0) {
        const updated = [...reviews];
        updated[existingIndex] = review;
        setReviews(updated);
      } else {
        setReviews([review, ...reviews]);
      }
      setShowReviewForm(false);
      setReviewForm({ rating: 5, comment: "" });
      const reviewsData = await api.reviews.getByDoctor(doctorId);
      setReviewStats(reviewsData.stats);
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await api.reviews.delete(reviewId);
      setReviews(reviews.filter((r) => r._id !== reviewId));
      const reviewsData = await api.reviews.getByDoctor(doctorId);
      setReviewStats(reviewsData.stats);
    } catch (error) {
      console.error(error);
    }
  };

  const handleBook = async (payload) => {
    try {
      await api.createAppointment(payload);
      const data = await api.getAppointments({ doctorId, date: selectedDate, limit: 50 });
      setAppointments(data.appointments);
      setSelectedSlot("");
      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-500">Doctor not found.</p>
        <button onClick={() => onNavigate("home")} className="mt-4 text-blue-600">Go back</button>
      </div>
    );
  }

  const renderStars = (rating, interactive = false, size = "w-5 h-5") => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} cursor-${interactive ? "pointer" : "default"} ${
              star <= rating ? "text-amber-400 fill-amber-400" : "text-slate-300"
            }`}
            onClick={interactive ? () => setReviewForm({ ...reviewForm, rating: star }) : undefined}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => onNavigate("home")}
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600 mb-6 bg-transparent border-none cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to doctors
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shrink-0">
            {doctor.name.split(" ").slice(-1)[0][0]}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">{doctor.name}</h1>
                <p className="text-blue-600 font-medium mt-1">{doctor.specialization}</p>
              </div>
              {user && (
                <button
                  onClick={toggleFavorite}
                  className="p-2 rounded-full hover:bg-red-50 bg-transparent border-none cursor-pointer transition-colors"
                >
                  {isFavorite ? (
                    <Heart className="w-6 h-6 text-red-500 fill-red-500" />
                  ) : (
                    <HeartOff className="w-6 h-6 text-slate-400" />
                  )}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3">
              <span className="flex items-center gap-1 text-sm text-slate-600">
                {renderStars(Math.round(doctor.rating))}
                <span className="font-semibold ml-1">{doctor.rating}</span>
                <span className="text-slate-400">({reviewStats?.totalReviews || 0} reviews)</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-4 mt-3">
              <span className="flex items-center gap-1.5 text-sm text-slate-600">
                <Award className="w-4 h-4 text-slate-400" />
                {doctor.experience} years experience
              </span>
              <span className="flex items-center gap-1.5 text-sm text-slate-600">
                <DollarSign className="w-4 h-4 text-slate-400" />
                ₹{doctor.consultationFee} per visit
              </span>
              <span className="flex items-center gap-1.5 text-sm text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" />
                Mon - Sat
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3">Select Date</h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <SlotGrid
            doctorId={doctorId}
            date={selectedDate}
            selectedSlot={selectedSlot}
            onSlotChange={setSelectedSlot}
          />
        </div>
        <BookingForm
          selectedDoctorId={doctorId}
          selectedDate={selectedDate}
          selectedSlot={selectedSlot}
          doctorInfo={doctor}
          onBook={handleBook}
        />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            Reviews & Ratings
          </h2>
          {user && (
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 border-none cursor-pointer transition-colors"
            >
              Write Review
            </button>
          )}
        </div>

        {reviewStats && reviewStats.totalReviews > 0 && (
          <div className="flex items-center gap-6 mb-6 p-4 bg-slate-50 rounded-xl">
            <div className="text-center">
              <p className="text-3xl font-bold text-slate-800">{reviewStats.avgRating}</p>
              {renderStars(Math.round(reviewStats.avgRating))}
              <p className="text-xs text-slate-500 mt-1">{reviewStats.totalReviews} reviews</p>
            </div>
            <div className="flex-1 space-y-1">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviewStats.distribution[star] || 0;
                const pct = reviewStats.totalReviews > 0 ? (count / reviewStats.totalReviews) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-slate-500">{star}</span>
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }}></div>
                    </div>
                    <span className="w-6 text-right text-slate-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showReviewForm && (
          <form onSubmit={submitReview} className="mb-6 p-4 border border-blue-200 rounded-xl bg-blue-50">
            <div className="mb-3">
              <label className="text-sm text-slate-600 mb-1 block">Your Rating</label>
              {renderStars(reviewForm.rating, true)}
            </div>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your experience..."
              rows={3}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex gap-2 mt-3">
              <button type="submit" className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 border-none cursor-pointer transition-colors">
                <Send className="w-4 h-4" /> Submit
              </button>
              <button type="button" onClick={() => setShowReviewForm(false)} className="px-4 py-2 bg-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-300 border-none cursor-pointer transition-colors">
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-4">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="border-b border-slate-100 pb-4 last:border-none">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">
                        {review.user?.name?.[0] || "U"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">{review.user?.name || "Anonymous"}</p>
                        <p className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="mt-2">{renderStars(review.rating, false, "w-4 h-4")}</div>
                    {review.comment && <p className="text-sm text-slate-600 mt-2">{review.comment}</p>}
                  </div>
                  {(user?._id === review.user?._id || user?.role === "admin") && (
                    <button onClick={() => deleteReview(review._id)} className="p-1.5 hover:bg-red-50 rounded-lg bg-transparent border-none cursor-pointer">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default DoctorProfilePage;

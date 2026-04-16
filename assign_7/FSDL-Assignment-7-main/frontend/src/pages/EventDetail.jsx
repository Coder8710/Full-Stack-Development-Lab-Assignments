import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Star, MapPin, Calendar,
  BarChart3, Sparkles, Loader2, ChevronLeft, ChevronRight,
  MessageSquare, Image as ImageIcon,
} from "lucide-react";
import {
  createReview, getEventReviews, getEvent, seedEvents, getSummary,
} from "../api";
import { useAuth } from "../context/AuthContext";
import ReviewForm from "../components/ReviewForm";
import ReviewList from "../components/ReviewList";
import AnalyticsDashboard from "../components/AnalyticsDashboard";
import StarRating from "../components/StarRating";
import { SkeletonCard, SkeletonList } from "../components/Skeleton";
import toast from "react-hot-toast";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL?.replace("/api", "") || "http://localhost:5000";

function formatDate(input) {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return input;
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [reviewsData, setReviewsData] = useState({
    avgRating: 0, total: 0, reviews: [],
    page: 1, totalPages: 1, ratingDistribution: [],
  });
  const [loading, setLoading] = useState({ app: true, reviews: false, submit: false });
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function init() {
      try {
        await seedEvents();
        const data = await getEvent(id);
        setEvent(data);
      } catch (err) {
        setError(err.message || "Event not found");
      } finally {
        setLoading((p) => ({ ...p, app: false }));
      }
    }
    init();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    loadReviews();
    setPage(1);
  }, [id]);

  useEffect(() => {
    if (!id) return;
    loadReviews();
  }, [page]);

  useEffect(() => {
    if (!id) return;
    const socket = io(SOCKET_URL);
    socket.emit("join-event", id);
    socket.on("new-review", (review) => {
      setReviewsData((prev) => ({
        ...prev,
        reviews: [review, ...prev.reviews],
        total: prev.total + 1,
      }));
    });
    return () => { socket.emit("leave-event", id); socket.disconnect(); };
  }, [id]);

  async function loadReviews() {
    setLoading((p) => ({ ...p, reviews: true }));
    try {
      setReviewsData(await getEventReviews(id, "latest", page));
    } catch (err) {
      setError(err.message || "Failed to load reviews");
    } finally {
      setLoading((p) => ({ ...p, reviews: false }));
    }
  }

  async function handleAddReview(formData) {
    setLoading((p) => ({ ...p, submit: true }));
    setError("");
    try {
      await createReview(id, { ...formData, rating: Number(formData.rating) });
      setReviewsData(await getEventReviews(id, "latest", page));
      return true;
    } catch (err) {
      setError(err.message || "Failed to submit review");
      return false;
    } finally {
      setLoading((p) => ({ ...p, submit: false }));
    }
  }

  async function handleGenerateSummary() {
    setSummaryLoading(true);
    try { setSummary((await getSummary(id)).summary); }
    catch { toast.error("Failed to generate summary"); }
    finally { setSummaryLoading(false); }
  }

  if (loading.app) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SkeletonCard />
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card-solid p-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Event Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
          <Link to="/events" className="btn-primary px-6 py-3 inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back Button */}
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Events
        </Link>
      </motion.div>

      {/* Error Banner */}
      <AnimatePresence>
        {error && event && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={() => setError("")}
            className="glass-card-solid p-4 border-l-4 border-red-500 bg-red-50/80 dark:bg-red-900/20 cursor-pointer flex items-center gap-3"
          >
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
            <span className="ml-auto text-xs text-red-500">Click to dismiss</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Event Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-4"
        >
          {event ? (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card-solid overflow-hidden"
            >
              {event.imageUrl ? (
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={event.imageUrl}
                    alt={event.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
              ) : (
                <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-white/30" />
                </div>
              )}

              <div className="p-5">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {event.name}
                </h2>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(event.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-purple-800">
                    <MapPin className="w-3.5 h-3.5" />
                    {event.venue}
                  </span>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                  {event.description}
                </p>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <StarRating value={Math.round(reviewsData.avgRating)} readonly size={14} />
                    </div>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{reviewsData.avgRating}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Avg Rating</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 text-center">
                    <MessageSquare className="w-5 h-5 mx-auto mb-1 text-indigo-500" />
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{reviewsData.total}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Reviews</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4 flex-wrap">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowAnalytics(!showAnalytics)}
                    className="btn-secondary flex-1 py-2.5 text-sm flex items-center justify-center gap-2"
                  >
                    <BarChart3 className="w-4 h-4" />
                    {showAnalytics ? "Hide" : "Analytics"}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGenerateSummary}
                    disabled={summaryLoading}
                    className="btn-primary flex-1 py-2.5 text-sm flex items-center justify-center gap-2"
                  >
                    {summaryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    AI Summary
                  </motion.button>
                </div>

                {/* AI Summary */}
                <AnimatePresence>
                  {summary && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">AI Summary</h4>
                      </div>
                      <p className="text-sm text-emerald-700 dark:text-emerald-400 leading-relaxed">{summary}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <SkeletonCard />
          )}

          {/* Analytics */}
          <AnimatePresence>
            {showAnalytics && id && (
              <AnalyticsDashboard eventId={id} />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right: Reviews */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3 space-y-4"
        >
          <ReviewForm onSubmit={handleAddReview} isLoading={loading.submit} />

          {loading.reviews ? (
            <SkeletonList count={4} />
          ) : (
            <>
              <ReviewList
                reviews={reviewsData.reviews}
                eventId={id}
                onRefresh={loadReviews}
              />
              {reviewsData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="btn-secondary px-4 py-2 text-sm flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </motion.button>
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Page {reviewsData.page} of {reviewsData.totalPages}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={page >= reviewsData.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-secondary px-4 py-2 text-sm flex items-center gap-1.5"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

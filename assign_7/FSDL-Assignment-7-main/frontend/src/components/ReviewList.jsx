import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ThumbsUp,
  ThumbsDown,
  Pencil,
  Trash2,
  Download,
  FileText,
  FileSpreadsheet,
  SortAsc,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { likeReview, dislikeReview, updateReview, deleteReview, getExportUrl } from "../api";
import StarRating from "./StarRating";
import toast from "react-hot-toast";

function formatDate(input) {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Avatar({ name }) {
  const initial = name?.[0]?.toUpperCase() || "?";
  const colors = [
    "from-indigo-500 to-purple-500",
    "from-pink-500 to-rose-500",
    "from-emerald-500 to-teal-500",
    "from-amber-500 to-orange-500",
    "from-cyan-500 to-blue-500",
  ];
  const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;

  return (
    <div
      className={`w-10 h-10 rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0`}
    >
      {initial}
    </div>
  );
}

function ReviewItem({ review, onUpdate, onDelete }) {
  const { user } = useAuth();
  const [likesCount, setLikesCount] = useState(review.likesCount || 0);
  const [dislikesCount, setDislikesCount] = useState(review.dislikesCount || 0);
  const [userLiked, setUserLiked] = useState(user && review.likes?.includes(user._id));
  const [userDisliked, setUserDisliked] = useState(user && review.dislikes?.includes(user._id));
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ rating: review.rating, comment: review.comment });

  const isOwner = user && review.user?._id === user._id;
  const isAdmin = user?.role === "admin";
  const canEdit = isOwner || (isAdmin && !review.user);
  const canDelete = isOwner || isAdmin;

  async function handleLike() {
    if (!user) { toast.error("Please login to like reviews"); return; }
    try {
      const data = await likeReview(review._id);
      setLikesCount(data.likesCount);
      setDislikesCount(data.dislikesCount);
      setUserLiked(data.userLiked);
      setUserDisliked(data.userDisliked);
    } catch (err) { toast.error(err.message); }
  }

  async function handleDislike() {
    if (!user) { toast.error("Please login to dislike reviews"); return; }
    try {
      const data = await dislikeReview(review._id);
      setLikesCount(data.likesCount);
      setDislikesCount(data.dislikesCount);
      setUserLiked(data.userLiked);
      setUserDisliked(data.userDisliked);
    } catch (err) { toast.error(err.message); }
  }

  async function handleEdit(e) {
    e.preventDefault();
    try {
      await updateReview(review._id, editForm);
      toast.success("Review updated!");
      setEditing(false);
      onUpdate();
    } catch (err) { toast.error(err.message); }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReview(review._id);
      toast.success("Review deleted!");
      onDelete();
    } catch (err) { toast.error(err.message); }
  }

  if (editing) {
    return (
      <motion.div
        layout
        className="glass-card-solid p-5 border-l-4 border-indigo-500"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 block">Rating</label>
            <StarRating
              value={editForm.rating}
              onChange={(val) => setEditForm((p) => ({ ...p, rating: val }))}
              size={24}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 block">Comment</label>
            <textarea
              value={editForm.comment}
              onChange={(e) => setEditForm((p) => ({ ...p, comment: e.target.value }))}
              rows={3}
              maxLength={500}
              required
              className="input-field resize-none"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary px-4 py-2 text-sm">
              Save
            </button>
            <button type="button" onClick={() => setEditing(false)} className="btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      whileHover={{ y: -2 }}
      className="glass-card-solid p-5 group hover:shadow-lg transition-shadow duration-300"
    >
      <div className="flex items-start gap-3">
        <Avatar name={review.studentName} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <span className="font-semibold text-gray-900 dark:text-white text-sm">
                {review.studentName}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500 ml-2">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <StarRating value={review.rating} readonly size={14} />
          </div>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {review.comment}
          </p>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                userLiked
                  ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700"
                  : "bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600"
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              {likesCount}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleDislike}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                userDisliked
                  ? "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700"
                  : "bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
              }`}
            >
              <ThumbsDown className="w-3.5 h-3.5" />
              {dislikesCount}
            </motion.button>

            {canEdit && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 transition-all duration-200"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </motion.button>
            )}

            {canDelete && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-all duration-200"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ReviewList({ reviews, eventId, onRefresh }) {
  const [sortBy, setSortBy] = useState("latest");

  const sorted = [...reviews].sort((a, b) => {
    if (sortBy === "most_liked") return (b.likesCount || 0) - (a.likesCount || 0);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card-solid p-6"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-500" />
            Reviews
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Feedback from attendees
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <SortAsc className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field pl-9 pr-8 py-2 text-sm w-auto min-w-[140px]"
            >
              <option value="latest">Latest</option>
              <option value="most_liked">Most Liked</option>
            </select>
          </div>

          {eventId && (
            <div className="flex gap-1">
              <a
                href={getExportUrl(eventId, "csv")}
                download
                className="btn-ghost px-3 py-2 text-xs flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                CSV
              </a>
              <a
                href={getExportUrl(eventId, "pdf")}
                download
                className="btn-ghost px-3 py-2 text-xs flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF
              </a>
            </div>
          )}
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <MessageSquare className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            No reviews yet
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Be the first to share your experience!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {sorted.map((review) => (
              <ReviewItem
                key={review._id}
                review={review}
                onUpdate={onRefresh}
                onDelete={onRefresh}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, User, MessageSquare, Loader2 } from "lucide-react";
import StarRating from "./StarRating";
import toast from "react-hot-toast";

export default function ReviewForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    studentName: "",
    rating: 5,
    comment: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (formData.comment.length > 500) {
      toast.error("Comment must be 500 characters or less");
      return;
    }
    const wasSaved = await onSubmit(formData);
    if (wasSaved) {
      setFormData({ studentName: "", rating: 5, comment: "" });
      toast.success("Review submitted!");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card-solid p-6"
    >
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
        Write a Review
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Your feedback helps improve upcoming campus events.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            <User className="w-4 h-4" />
            Name
          </label>
          <input
            name="studentName"
            value={formData.studentName}
            onChange={handleChange}
            placeholder="Your name"
            required
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            Rating
          </label>
          <div className="flex items-center gap-3">
            <StarRating
              value={formData.rating}
              onChange={(val) => setFormData((prev) => ({ ...prev, rating: val }))}
              size={28}
            />
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {formData.rating}/5
            </span>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            <MessageSquare className="w-4 h-4" />
            Comment
          </label>
          <textarea
            name="comment"
            value={formData.comment}
            onChange={handleChange}
            placeholder="Share your experience..."
            rows={4}
            maxLength={500}
            required
            className="input-field resize-none"
          />
          <div className="text-right mt-1">
            <span
              className={`text-xs font-medium ${
                formData.comment.length > 450
                  ? "text-red-500"
                  : "text-gray-400 dark:text-gray-500"
              }`}
            >
              {formData.comment.length}/500
            </span>
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {isLoading ? "Submitting..." : "Post Review"}
        </motion.button>
      </form>
    </motion.div>
  );
}

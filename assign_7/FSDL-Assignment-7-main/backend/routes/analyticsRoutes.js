const express = require("express");
const Review = require("../models/Review");
const Event = require("../models/Event");

const router = express.Router();

router.get("/events/:eventId/analytics", async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const reviews = await Review.find({ event: eventId });
    const total = reviews.length;

    const avgRating =
      total === 0 ? 0 : Number((reviews.reduce((s, r) => s + r.rating, 0) / total).toFixed(1));

    const distribution = [1, 2, 3, 4, 5].map((star) => ({
      star: `${star}★`,
      count: reviews.filter((r) => r.rating === star).length,
      percentage:
        total > 0
          ? Number(((reviews.filter((r) => r.rating === star).length / total) * 100).toFixed(1))
          : 0,
    }));

    const monthlyTrend = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthReviews = reviews.filter(
        (r) => new Date(r.createdAt) >= d && new Date(r.createdAt) <= monthEnd
      );
      monthlyTrend.push({
        month: d.toLocaleString("default", { month: "short", year: "2-digit" }),
        count: monthReviews.length,
        avgRating:
          monthReviews.length > 0
            ? Number(
                (monthReviews.reduce((s, r) => s + r.rating, 0) / monthReviews.length).toFixed(1)
              )
            : 0,
      });
    }

    return res.json({
      total,
      avgRating,
      distribution,
      monthlyTrend,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

module.exports = router;

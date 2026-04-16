const express = require("express");
const { z } = require("zod");
const Review = require("../models/Review");
const Event = require("../models/Event");
const { authenticate, optionalAuth } = require("../middleware/auth");

const router = express.Router();

const reviewSchema = z.object({
  studentName: z.string().min(1, "Name is required").max(100),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1, "Comment is required").max(500),
});

router.get("/events/:eventId/reviews", async (req, res) => {
  try {
    const { eventId } = req.params;
    const { sort = "latest", page = 1, limit = 20 } = req.query;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const sortOption = sort === "most_liked" ? { likesCount: -1 } : { createdAt: -1 };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [reviews, total] = await Promise.all([
      Review.find({ event: eventId })
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .populate("user", "name email"),
      Review.countDocuments({ event: eventId }),
    ]);

    const allReviews = await Review.find({ event: eventId });
    const avgRating =
      total === 0
        ? 0
        : Number((allReviews.reduce((s, r) => s + r.rating, 0) / total).toFixed(1));

    const ratingDistribution = [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: allReviews.filter((r) => r.rating === star).length,
    }));

    const reviewsWithCounts = reviews.map((r) => ({
      ...r.toObject(),
      likesCount: r.likes.length,
      dislikesCount: r.dislikes.length,
    }));

    return res.json({
      avgRating,
      total,
      ratingDistribution,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      reviews: reviewsWithCounts,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch reviews" });
  }
});

router.post("/events/:eventId/reviews", optionalAuth, async (req, res) => {
  try {
    const { eventId } = req.params;
    const data = reviewSchema.parse(req.body);

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (req.user) {
      const existing = await Review.findOne({ event: eventId, user: req.user._id });
      if (existing) {
        return res.status(400).json({ message: "You already reviewed this event" });
      }
    }

    const review = await Review.create({
      event: eventId,
      user: req.user ? req.user._id : null,
      studentName: data.studentName,
      rating: data.rating,
      comment: data.comment,
    });

    const populated = await review.populate("user", "name email");

    if (req.app.get("io")) {
      req.app.get("io").to(`event-${eventId}`).emit("new-review", {
        ...populated.toObject(),
        likesCount: 0,
        dislikesCount: 0,
      });
    }

    return res.status(201).json(populated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return res.status(500).json({ message: "Failed to create review" });
  }
});

router.put("/reviews/:reviewId", authenticate, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });

    if (review.user && review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only edit your own reviews" });
    }
    if (!review.user && req.user.role !== "admin") {
      return res.status(403).json({ message: "Cannot edit anonymous reviews" });
    }

    const data = reviewSchema.partial().parse(req.body);
    Object.assign(review, data);
    await review.save();

    const populated = await review.populate("user", "name email");
    return res.json(populated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return res.status(500).json({ message: "Failed to update review" });
  }
});

router.delete("/reviews/:reviewId", authenticate, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const isOwner = review.user && review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "You can only delete your own reviews" });
    }

    await Review.findByIdAndDelete(req.params.reviewId);
    return res.json({ message: "Review deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete review" });
  }
});

router.post("/reviews/:reviewId/like", authenticate, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const userId = req.user._id;
    const hasLiked = review.likes.includes(userId);
    const hasDisliked = review.dislikes.includes(userId);

    if (hasLiked) {
      review.likes.pull(userId);
    } else {
      review.likes.push(userId);
      if (hasDisliked) review.dislikes.pull(userId);
    }

    await review.save();
    return res.json({
      likesCount: review.likes.length,
      dislikesCount: review.dislikes.length,
      userLiked: !hasLiked,
      userDisliked: false,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to toggle like" });
  }
});

router.post("/reviews/:reviewId/dislike", authenticate, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const userId = req.user._id;
    const hasLiked = review.likes.includes(userId);
    const hasDisliked = review.dislikes.includes(userId);

    if (hasDisliked) {
      review.dislikes.pull(userId);
    } else {
      review.dislikes.push(userId);
      if (hasLiked) review.likes.pull(userId);
    }

    await review.save();
    return res.json({
      likesCount: review.likes.length,
      dislikesCount: review.dislikes.length,
      userLiked: false,
      userDisliked: !hasDisliked,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to toggle dislike" });
  }
});

router.get("/events/:eventId/reviews/export/csv", async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId }).sort({ createdAt: -1 });
    const event = await Event.findById(req.params.eventId);

    const { Parser } = require("json2csv");
    const fields = ["studentName", "rating", "comment", "createdAt"];
    const parser = new Parser({ fields });
    const csv = parser.parse(reviews.map((r) => r.toObject()));

    res.header("Content-Type", "text/csv");
    res.header("Content-Disposition", `attachment; filename="${event?.name || "reviews"}-reviews.csv"`);
    return res.send(csv);
  } catch (error) {
    return res.status(500).json({ message: "Failed to export CSV" });
  }
});

router.get("/events/:eventId/reviews/export/pdf", async (req, res) => {
  try {
    const PDFDocument = require("pdfkit");
    const reviews = await Review.find({ event: req.params.eventId }).sort({ createdAt: -1 });
    const event = await Event.findById(req.params.eventId);

    const doc = new PDFDocument();
    res.header("Content-Type", "application/pdf");
    res.header("Content-Disposition", `attachment; filename="${event?.name || "reviews"}-reviews.pdf"`);

    doc.pipe(res);
    doc.fontSize(20).text(`${event?.name || "Event"} - Reviews`, { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Total Reviews: ${reviews.length}`);
    doc.moveDown();

    reviews.forEach((review, i) => {
      doc.fontSize(11).text(`${i + 1}. ${review.studentName} - ${review.rating}/5`);
      doc.fontSize(10).text(`   ${review.comment}`);
      doc.fontSize(9).fillColor("gray").text(`   ${review.createdAt.toLocaleDateString()}`);
      doc.fillColor("black").moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    return res.status(500).json({ message: "Failed to export PDF" });
  }
});

module.exports = router;

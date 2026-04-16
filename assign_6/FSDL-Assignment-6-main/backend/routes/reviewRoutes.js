import express from "express";
import Review from "../models/Review.js";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/doctor/:doctorId", async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [reviews, total] = await Promise.all([
      Review.find({ doctor: req.params.doctorId })
        .populate("user", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments({ doctor: req.params.doctorId })
    ]);

    const stats = await Review.aggregate([
      { $match: { doctor: reviews[0]?.doctor || req.params.doctorId } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
          distribution: {
            $push: "$rating"
          }
        }
      }
    ]);

    let ratingStats = { avgRating: 0, totalReviews: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
    if (stats.length > 0) {
      ratingStats.avgRating = Math.round(stats[0].avgRating * 10) / 10;
      ratingStats.totalReviews = stats[0].totalReviews;
      stats[0].distribution.forEach((r) => {
        ratingStats.distribution[r] = (ratingStats.distribution[r] || 0) + 1;
      });
    }

    res.json({
      reviews,
      stats: ratingStats,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reviews", error: error.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { doctorId, rating, comment, appointmentId } = req.body;

    if (!doctorId || !rating) {
      return res.status(400).json({ message: "Doctor and rating are required" });
    }

    const hasAppointment = await Appointment.findOne({
      user: req.user._id,
      doctor: doctorId,
      status: { $in: ["confirmed", "completed"] }
    });

    if (!hasAppointment) {
      return res.status(403).json({ message: "You can only review doctors you have visited" });
    }

    const existing = await Review.findOne({ doctor: doctorId, user: req.user._id });
    if (existing) {
      existing.rating = rating;
      existing.comment = comment;
      await existing.save();
      const populated = await existing.populate("user", "name");
      return res.json(populated);
    }

    const review = await Review.create({
      doctor: doctorId,
      user: req.user._id,
      appointment: appointmentId,
      rating,
      comment
    });

    const allReviews = await Review.find({ doctor: doctorId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Doctor.findByIdAndUpdate(doctorId, { rating: Math.round(avgRating * 10) / 10 });

    const populated = await review.populate("user", "name");
    res.status(201).json(populated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You already reviewed this doctor" });
    }
    res.status(500).json({ message: "Failed to create review", error: error.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const doctorId = review.doctor;
    await review.deleteOne();

    const allReviews = await Review.find({ doctor: doctorId });
    const avgRating = allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 4.0;
    await Doctor.findByIdAndUpdate(doctorId, { rating: Math.round(avgRating * 10) / 10 });

    res.json({ message: "Review deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete review", error: error.message });
  }
});

export default router;

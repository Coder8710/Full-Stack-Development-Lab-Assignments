import express from "express";
import Favorite from "../models/Favorite.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get("/", async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id })
      .populate("doctor", "name specialization rating experience consultationFee image")
      .sort({ createdAt: -1 });

    res.json(favorites.map((f) => f.doctor));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch favorites", error: error.message });
  }
});

router.post("/:doctorId", async (req, res) => {
  try {
    const existing = await Favorite.findOne({
      user: req.user._id,
      doctor: req.params.doctorId
    });

    if (existing) {
      return res.status(409).json({ message: "Already in favorites" });
    }

    await Favorite.create({
      user: req.user._id,
      doctor: req.params.doctorId
    });

    res.status(201).json({ message: "Added to favorites" });
  } catch (error) {
    res.status(500).json({ message: "Failed to add favorite", error: error.message });
  }
});

router.delete("/:doctorId", async (req, res) => {
  try {
    await Favorite.findOneAndDelete({
      user: req.user._id,
      doctor: req.params.doctorId
    });

    res.json({ message: "Removed from favorites" });
  } catch (error) {
    res.status(500).json({ message: "Failed to remove favorite", error: error.message });
  }
});

router.get("/check/:doctorId", async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user._id,
      doctor: req.params.doctorId
    });

    res.json({ isFavorite: !!favorite });
  } catch (error) {
    res.status(500).json({ message: "Failed to check favorite", error: error.message });
  }
});

export default router;

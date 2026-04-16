import express from "express";
import Doctor from "../models/Doctor.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/specializations", async (_req, res) => {
  try {
    const specializations = await Doctor.distinct("specialization");
    res.json(specializations.sort());
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch specializations", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch doctor", error: error.message });
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name, specialization, experience, rating, consultationFee, availability, image } = req.body;

    if (!name || !specialization) {
      return res.status(400).json({ message: "Name and specialization are required" });
    }

    const doctor = await Doctor.create({
      name,
      specialization,
      experience,
      rating,
      consultationFee,
      availability,
      image
    });

    res.status(201).json(doctor);
  } catch (error) {
    res.status(500).json({ message: "Failed to create doctor", error: error.message });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: "Failed to update doctor", error: error.message });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json({ message: "Doctor deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete doctor", error: error.message });
  }
});

export default router;

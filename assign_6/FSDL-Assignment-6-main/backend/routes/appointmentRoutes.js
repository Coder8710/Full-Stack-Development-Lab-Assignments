import express from "express";
import Appointment from "../models/Appointment.js";
import { sendBookingConfirmation, sendCancellationEmail } from "../utils/email.js";
import { createNotification } from "./notificationRoutes.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { doctorId, date, userId, status, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (doctorId) filter.doctor = doctorId;
    if (date) filter.date = date;
    if (userId) filter.user = userId;
    if (status) filter.status = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate("doctor", "name specialization image consultationFee")
        .populate("user", "name email")
        .sort({ date: 1, slot: 1 })
        .skip(skip)
        .limit(limitNum),
      Appointment.countDocuments(filter)
    ]);

    res.json({
      appointments,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch appointments", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("doctor", "name specialization image consultationFee")
      .populate("user", "name email");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch appointment", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { patientName, patientEmail, doctor, date, slot, reason, userId } = req.body;

    if (!patientName || !patientEmail || !doctor || !date || !slot) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const appointment = await Appointment.create({
      patientName,
      patientEmail,
      doctor,
      date,
      slot,
      reason,
      user: userId || null
    });

    const saved = await appointment.populate("doctor", "name specialization");

    const io = req.app.get("io");
    if (io) {
      io.emit("slot-booked", { doctorId: doctor, date, slot });
    }

    sendBookingConfirmation({
      patientName,
      patientEmail,
      doctor: saved.doctor,
      date,
      slot,
      reason: reason || "General Checkup"
    }).catch(() => {});

    if (userId) {
      createNotification(
        userId,
        "Appointment Confirmed",
        `Your appointment with ${saved.doctor.name} on ${date} at ${slot} has been booked.`,
        "appointment",
        "/my-appointments"
      );
    }

    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This slot is already booked" });
    }

    res.status(500).json({ message: "Failed to create appointment", error: error.message });
  }
});

router.put("/:id/reschedule", async (req, res) => {
  try {
    const { date, slot } = req.body;

    if (!date || !slot) {
      return res.status(400).json({ message: "New date and slot are required" });
    }

    const appointment = await Appointment.findById(req.params.id).populate("doctor", "name specialization");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status === "cancelled" || appointment.status === "completed") {
      return res.status(400).json({ message: "Cannot reschedule a cancelled or completed appointment" });
    }

    const oldDate = appointment.date;
    const oldSlot = appointment.slot;

    const conflicting = await Appointment.findOne({
      doctor: appointment.doctor._id,
      date,
      slot,
      status: { $ne: "cancelled" },
      _id: { $ne: appointment._id }
    });

    if (conflicting) {
      return res.status(409).json({ message: "This slot is already booked" });
    }

    appointment.date = date;
    appointment.slot = slot;
    appointment.status = "confirmed";
    await appointment.save();

    const updated = await appointment.populate("doctor", "name specialization");

    const io = req.app.get("io");
    if (io) {
      io.emit("slot-freed", { doctorId: appointment.doctor._id, date: oldDate, slot: oldSlot });
      io.emit("slot-booked", { doctorId: appointment.doctor._id, date, slot });
    }

    if (appointment.user) {
      createNotification(
        appointment.user,
        "Appointment Rescheduled",
        `Your appointment with ${appointment.doctor.name} has been moved from ${oldDate} ${oldSlot} to ${date} ${slot}.`,
        "appointment",
        "/my-appointments"
      );
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to reschedule appointment", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate("doctor", "name specialization");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const appointmentData = {
      patientName: appointment.patientName,
      patientEmail: appointment.patientEmail,
      doctor: appointment.doctor,
      date: appointment.date,
      slot: appointment.slot
    };

    const oldUserId = appointment.user;

    appointment.status = "cancelled";
    await appointment.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("slot-freed", { doctorId: appointment.doctor._id, date: appointment.date, slot: appointment.slot });
    }

    sendCancellationEmail(appointmentData).catch(() => {});

    if (oldUserId) {
      createNotification(
        oldUserId,
        "Appointment Cancelled",
        `Your appointment with ${appointment.doctor.name} on ${appointment.date} at ${appointment.slot} has been cancelled.`,
        "appointment",
        "/my-appointments"
      );
    }

    res.json({ message: "Appointment cancelled" });
  } catch (error) {
    res.status(500).json({ message: "Failed to cancel appointment", error: error.message });
  }
});

export default router;

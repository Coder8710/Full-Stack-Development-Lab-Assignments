import express from "express";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get("/stats", async (_req, res) => {
  try {
    const totalAppointments = await Appointment.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await User.countDocuments({ role: "patient" });
    const pendingAppointments = await Appointment.countDocuments({ status: "pending" });
    const confirmedAppointments = await Appointment.countDocuments({ status: "confirmed" });
    const completedAppointments = await Appointment.countDocuments({ status: "completed" });
    const cancelledAppointments = await Appointment.countDocuments({ status: "cancelled" });

    const today = new Date().toISOString().split("T")[0];
    const todayAppointments = await Appointment.countDocuments({ date: today });

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const count = await Appointment.countDocuments({ date: dateStr });
      last7Days.push({ date: dateStr, count });
    }

    res.json({
      totalAppointments,
      totalDoctors,
      totalPatients,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      todayAppointments,
      last7Days
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stats", error: error.message });
  }
});

router.get("/doctor-performance", async (_req, res) => {
  try {
    const doctors = await Doctor.find();

    const performance = await Promise.all(
      doctors.map(async (doctor) => {
        const total = await Appointment.countDocuments({ doctor: doctor._id });
        const completed = await Appointment.countDocuments({ doctor: doctor._id, status: "completed" });
        const cancelled = await Appointment.countDocuments({ doctor: doctor._id, status: "cancelled" });
        const upcoming = await Appointment.countDocuments({
          doctor: doctor._id,
          status: { $in: ["pending", "confirmed"] }
        });

        return {
          doctorId: doctor._id,
          name: doctor.name,
          specialization: doctor.specialization,
          totalAppointments: total,
          completed,
          cancelled,
          upcoming
        };
      })
    );

    res.json(performance);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch doctor performance", error: error.message });
  }
});

router.patch("/appointments/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "completed", "cancelled"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("doctor", "name specialization");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("appointment-updated", { appointment });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: "Failed to update status", error: error.message });
  }
});

export default router;

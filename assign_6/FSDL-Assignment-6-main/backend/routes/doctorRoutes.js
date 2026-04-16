import express from "express";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Review from "../models/Review.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

router.get("/", async (req, res) => {
  try {
    const { search, specialization } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } }
      ];
    }

    if (specialization) {
      filter.specialization = { $regex: specialization, $options: "i" };
    }

    const doctors = await Doctor.find(filter).sort({ rating: -1, name: 1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch doctors", error: error.message });
  }
});

router.get("/:id/slots", async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (!date) {
      return res.status(400).json({ message: "Date parameter is required" });
    }

    const dayName = DAYS[new Date(date).getDay()];
    let availableSlots = doctor.availability.get(dayName) || [];

    const bookedAppointments = await Appointment.find({
      doctor: req.params.id,
      date,
      status: { $ne: "cancelled" }
    });

    const bookedSlots = bookedAppointments.map((a) => a.slot);

    const slotsWithStatus = availableSlots.map((slot) => ({
      time: slot,
      available: !bookedSlots.includes(slot)
    }));

    res.json({ day: dayName, slots: slotsWithStatus });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch slots", error: error.message });
  }
});

router.get("/:id/suggest", async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (!date) {
      return res.status(400).json({ message: "Date parameter is required" });
    }

    const dayName = DAYS[new Date(date).getDay()];
    const availableSlots = doctor.availability.get(dayName) || [];

    const last30Days = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(date);
      d.setDate(d.getDate() - i);
      last30Days.push(d.toISOString().split("T")[0]);
    }

    const historicalBookings = await Appointment.aggregate([
      {
        $match: {
          doctor: doctor._id,
          date: { $in: last30Days },
          status: { $ne: "cancelled" }
        }
      },
      { $group: { _id: "$slot", count: { $sum: 1 } } },
      { $sort: { count: 1 } }
    ]);

    const bookedToday = await Appointment.find({
      doctor: req.params.id,
      date,
      status: { $ne: "cancelled" }
    }).select("slot");

    const bookedTodaySlots = bookedToday.map((a) => a.slot);

    const suggestion = availableSlots
      .filter((slot) => !bookedTodaySlots.includes(slot))
      .map((slot) => {
        const historical = historicalBookings.find((h) => h._id === slot);
        return {
          time: slot,
          historicalBookings: historical ? historical.count : 0,
          score: historical ? historical.count : 0
        };
      })
      .sort((a, b) => a.score - b.score);

    res.json({
      suggested: suggestion.length > 0 ? suggestion[0].time : null,
      allAvailable: suggestion
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to suggest slot", error: error.message });
  }
});

router.get("/:id/stats", async (req, res) => {
  try {
    const { period = "30" } = req.query;
    const days = parseInt(period);
    const doctorId = req.params.id;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().split("T")[0];

    const totalAppointments = await Appointment.countDocuments({ doctor: doctorId });
    const periodAppointments = await Appointment.countDocuments({
      doctor: doctorId,
      date: { $gte: startDateStr }
    });

    const statusBreakdown = await Appointment.aggregate([
      { $match: { doctor: doctor._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    const statusMap = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    statusBreakdown.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    const dailyData = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const count = await Appointment.countDocuments({
        doctor: doctorId,
        date: dateStr
      });
      dailyData.push({ date: dateStr, count });
    }

    const slotPopularity = await Appointment.aggregate([
      { $match: { doctor: doctor._id, status: { $ne: "cancelled" } } },
      { $group: { _id: "$slot", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const monthWise = await Appointment.aggregate([
      { $match: { doctor: doctor._id } },
      {
        $group: {
          _id: { $substr: ["$date", 0, 7] },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const recentPatients = await Appointment.find({ doctor: doctorId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("patientName patientEmail date slot status reason");

    const reviews = await Review.find({ doctor: doctorId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    const avgRating = await Review.aggregate([
      { $match: { doctor: doctor._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, total: { $sum: 1 } } }
    ]);

    const ratingInfo = avgRating.length > 0
      ? { avg: Math.round(avgRating[0].avg * 10) / 10, total: avgRating[0].total }
      : { avg: doctor.rating, total: 0 };

    const busiestDay = dailyData.reduce((max, d) => d.count > max.count ? d : max, { date: "-", count: 0 });
    const peakSlot = slotPopularity.length > 0 ? slotPopularity[0] : { _id: "-", count: 0 };

    res.json({
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        experience: doctor.experience,
        consultationFee: doctor.consultationFee
      },
      overview: {
        totalAppointments,
        periodAppointments,
        periodDays: days,
        completedCount: statusMap.completed,
        cancelledCount: statusMap.cancelled,
        pendingCount: statusMap.pending,
        confirmedCount: statusMap.confirmed,
        completionRate: totalAppointments > 0
          ? Math.round((statusMap.completed / totalAppointments) * 100)
          : 0,
        cancellationRate: totalAppointments > 0
          ? Math.round((statusMap.cancelled / totalAppointments) * 100)
          : 0,
        busiestDay: busiestDay.date,
        busiestDayCount: busiestDay.count,
        peakSlot: peakSlot._id,
        peakSlotCount: peakSlot.count
      },
      dailyData,
      slotPopularity,
      monthWise,
      recentPatients,
      reviews,
      rating: ratingInfo
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch doctor stats", error: error.message });
  }
});

export default router;

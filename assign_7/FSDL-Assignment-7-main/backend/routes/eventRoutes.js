const express = require("express");
const { z } = require("zod");
const Event = require("../models/Event");
const Review = require("../models/Review");
const { authenticate, requireAdmin, optionalAuth } = require("../middleware/auth");

const router = express.Router();

const eventSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  date: z.string().min(1, "Date is required"),
  venue: z.string().min(1, "Venue is required").max(200),
  description: z.string().max(1000).optional().default(""),
  imageUrl: z.string().url().optional().or(z.literal("")).default(""),
  location: z
    .object({
      lat: z.number().optional(),
      lng: z.number().optional(),
    })
    .optional(),
});

const defaultEvents = [
  {
    name: "Tech Fest 2026",
    date: new Date("2026-02-10"),
    venue: "Main Auditorium",
    description: "Annual technical event with coding, hackathon, and robotics competitions. Workshops on AI, cloud computing, and cybersecurity.",
    imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
  },
  {
    name: "Cultural Night",
    date: new Date("2026-01-22"),
    venue: "Open Air Theatre",
    description: "An evening of music, dance, and drama performances by students from all departments. Food stalls and art exhibitions included.",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800",
  },
  {
    name: "Startup Pitch Day",
    date: new Date("2025-12-15"),
    venue: "Seminar Hall",
    description: "Student teams pitch innovative startup ideas to industry mentors, angel investors, and a panel of judges for funding opportunities.",
    imageUrl: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800",
  },
  {
    name: "Annual Sports Meet",
    date: new Date("2026-03-05"),
    venue: "University Sports Complex",
    description: "Inter-department sports competition featuring cricket, football, basketball, badminton, and athletics. Cheer your team to victory!",
    imageUrl: "https://images.unsplash.com/photo-1461896836934-bd45ba8fcf9b?w=800",
  },
  {
    name: "AI & Machine Learning Workshop",
    date: new Date("2026-04-12"),
    venue: "Computer Lab Block B",
    description: "Hands-on workshop covering deep learning, natural language processing, and computer vision with industry experts from Google and Microsoft.",
    imageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800",
  },
  {
    name: "Photography Exhibition",
    date: new Date("2026-03-20"),
    venue: "Art Gallery Hall",
    description: "Showcase of stunning photographs by students capturing campus life, nature, street photography, and portraits. Vote for your favorites!",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
  },
  {
    name: "Music Festival",
    date: new Date("2026-04-25"),
    venue: "Central Lawn",
    description: "Live performances by student bands, solo artists, and a special guest appearance. Genres include rock, indie, classical fusion, and EDM.",
    imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800",
  },
  {
    name: "Hackathon 2026",
    date: new Date("2026-05-10"),
    venue: "Innovation Hub",
    description: "36-hour coding marathon where teams build solutions for real-world problems. Prizes worth ₹2 lakhs. Mentors available round the clock.",
    imageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800",
  },
  {
    name: "Literary Fest",
    date: new Date("2026-02-28"),
    venue: "Library Auditorium",
    description: "Debate competitions, poetry slam, creative writing workshops, and a book fair. Guest speakers include bestselling authors.",
    imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800",
  },
  {
    name: "Blood Donation Camp",
    date: new Date("2026-03-15"),
    venue: "Medical Center",
    description: "Annual blood donation drive in partnership with the Red Cross. Free health checkups, refreshments, and certificates for all donors.",
    imageUrl: "https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=800",
  },
  {
    name: "Alumni Reunion 2026",
    date: new Date("2026-06-01"),
    venue: "Convention Center",
    description: "Reconnect with old friends and classmates. Networking sessions, campus tour, gala dinner, and an award ceremony for distinguished alumni.",
    imageUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
  },
  {
    name: "Robotics Competition",
    date: new Date("2026-04-18"),
    venue: "Engineering Block A",
    description: "Build and battle autonomous robots in obstacle courses, line-following challenges, and combat arenas. Open to all engineering students.",
    imageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800",
  },
];

router.get("/seed-events", async (req, res) => {
  try {
    let seeded = 0;
    for (const event of defaultEvents) {
      const exists = await Event.findOne({ name: event.name });
      if (!exists) {
        await Event.create(event);
        seeded++;
      }
    }
    if (seeded > 0) {
      return res.status(201).json({ message: `${seeded} new events seeded` });
    }
    return res.json({ message: "All events already exist" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to seed events" });
  }
});

router.get("/events", async (req, res) => {
  try {
    const { search, sortBy, order } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const sortField = sortBy === "rating" ? "avgRating" : sortBy || "date";
    const sortOrder = order === "asc" ? 1 : -1;

    let events;
    if (sortField === "avgRating") {
      events = await Event.aggregate([
        { $match: filter },
        {
          $lookup: {
            from: "reviews",
            localField: "_id",
            foreignField: "event",
            as: "reviews",
          },
        },
        {
          $addFields: {
            avgRating: {
              $cond: {
                if: { $gt: [{ $size: "$reviews" }, 0] },
                then: { $round: [{ $avg: "$reviews.rating" }, 1] },
                else: 0,
              },
            },
            reviewCount: { $size: "$reviews" },
          },
        },
        { $sort: { avgRating: sortOrder } },
        { $project: { reviews: 0 } },
      ]);
    } else {
      events = await Event.find(filter).sort({ [sortField]: sortOrder });

      events = await Promise.all(
        events.map(async (event) => {
          const reviews = await Review.find({ event: event._id });
          const avgRating =
            reviews.length > 0
              ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
              : 0;
          return { ...event.toObject(), avgRating, reviewCount: reviews.length };
        })
      );
    }

    return res.json(events);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch events" });
  }
});

router.get("/events/:eventId", async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const reviews = await Review.find({ event: event._id });
    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
        : 0;

    return res.json({ ...event.toObject(), avgRating, reviewCount: reviews.length });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch event" });
  }
});

router.post("/events", authenticate, requireAdmin, async (req, res) => {
  try {
    const data = eventSchema.parse(req.body);
    const event = await Event.create({
      ...data,
      date: new Date(data.date),
    });
    return res.status(201).json(event);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return res.status(500).json({ message: "Failed to create event" });
  }
});

router.put("/events/:eventId", authenticate, requireAdmin, async (req, res) => {
  try {
    const data = eventSchema.partial().parse(req.body);
    if (data.date) data.date = new Date(data.date);

    const event = await Event.findByIdAndUpdate(req.params.eventId, data, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    return res.json(event);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return res.status(500).json({ message: "Failed to update event" });
  }
});

router.delete("/events/:eventId", authenticate, requireAdmin, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });
    await Review.deleteMany({ event: req.params.eventId });
    return res.json({ message: "Event and associated reviews deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete event" });
  }
});

module.exports = router;

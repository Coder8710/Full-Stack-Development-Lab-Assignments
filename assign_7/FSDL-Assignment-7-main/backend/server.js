const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const http = require("http");
const { Server } = require("socket.io");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const Review = require("./models/Review");
const Event = require("./models/Event");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

app.set("io", io);

app.use(cors());
app.use(express.json());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests, please try again later" },
});
app.use("/api", apiLimiter);

const reviewLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { message: "Too many reviews, please slow down" },
});
app.use("/api/events/:eventId/reviews", reviewLimiter);

app.get("/api/health", (req, res) => {
  res.json({ message: "API is running" });
});

app.use("/api", authRoutes);
app.use("/api", eventRoutes);
app.use("/api", reviewRoutes);
app.use("/api", analyticsRoutes);

app.post("/api/events/:eventId/summary", async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId });
    const event = await Event.findById(req.params.eventId);

    if (!event) return res.status(404).json({ message: "Event not found" });
    if (reviews.length === 0) return res.json({ summary: "No reviews to summarize yet." });

    const reviewTexts = reviews.map((r) => `[${r.rating}/5] ${r.comment}`).join("\n");

    if (process.env.OPENAI_API_KEY) {
      try {
        const { OpenAI } = require("openai");
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful assistant that summarizes event reviews. Provide a concise summary covering positive sentiment, negative sentiment, and key themes. Keep it under 150 words.",
            },
            {
              role: "user",
              content: `Summarize these reviews for "${event.name}":\n\n${reviewTexts}`,
            },
          ],
          max_tokens: 300,
        });

        return res.json({ summary: completion.choices[0].message.content });
      } catch (aiError) {
        console.error("OpenAI error:", aiError.message);
      }
    }

    const avgRating =
      reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    const positive = reviews.filter((r) => r.rating >= 4).length;
    const negative = reviews.filter((r) => r.rating <= 2).length;
    const neutral = reviews.length - positive - negative;

    const summary = `Based on ${reviews.length} reviews, "${event.name}" has an average rating of ${avgRating.toFixed(1)}/5. ` +
      `${positive} reviews are positive, ${neutral} are neutral, and ${negative} are negative. ` +
      (avgRating >= 4 ? "Overall, this event was well-received by attendees." :
       avgRating >= 3 ? "The event received mixed feedback from attendees." :
       "The event needs improvement based on attendee feedback.");

    return res.json({ summary });
  } catch (error) {
    return res.status(500).json({ message: "Failed to generate summary" });
  }
});

io.on("connection", (socket) => {
  socket.on("join-event", (eventId) => {
    socket.join(`event-${eventId}`);
  });

  socket.on("leave-event", (eventId) => {
    socket.leave(`event-${eventId}`);
  });

  socket.on("disconnect", () => {});
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();

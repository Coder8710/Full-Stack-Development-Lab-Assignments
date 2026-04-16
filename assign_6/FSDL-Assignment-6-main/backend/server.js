import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import doctorAdminRoutes from "./routes/doctorAdminRoutes.js";
import Doctor from "./models/Doctor.js";
import User from "./models/User.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "DELETE"]
  }
});

app.set("io", io);

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-doctor-room", (doctorId) => {
    socket.join(`doctor-${doctorId}`);
  });

  socket.on("leave-doctor-room", (doctorId) => {
    socket.leave(`doctor-${doctorId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Doctor Appointment API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/users", userRoutes);
app.use("/api/doctors-admin", doctorAdminRoutes);

const ensureSeedData = async () => {
  const doctorCount = await Doctor.countDocuments();

  if (doctorCount === 0) {
    await Doctor.insertMany([
      {
        name: "Dr. Priya Sharma",
        specialization: "Cardiologist",
        experience: 12,
        rating: 4.8,
        consultationFee: 800
      },
      {
        name: "Dr. Aman Verma",
        specialization: "Dentist",
        experience: 8,
        rating: 4.5,
        consultationFee: 500
      },
      {
        name: "Dr. Neha Iyer",
        specialization: "Dermatologist",
        experience: 10,
        rating: 4.7,
        consultationFee: 600
      },
      {
        name: "Dr. Rajesh Kumar",
        specialization: "Orthopedic",
        experience: 15,
        rating: 4.9,
        consultationFee: 900
      },
      {
        name: "Dr. Sunita Reddy",
        specialization: "Pediatrician",
        experience: 9,
        rating: 4.6,
        consultationFee: 550
      }
    ]);
    console.log("Default doctors added");
  }

  const adminExists = await User.findOne({ role: "admin" });
  if (!adminExists) {
    await User.create({
      name: "Admin",
      email: "admin@docbook.com",
      password: "admin123",
      role: "admin"
    });
    console.log("Admin user created: admin@docbook.com / admin123");
  }
};

const startServer = async () => {
  await connectDB();
  await ensureSeedData();

  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket server ready`);
  });
};

startServer();

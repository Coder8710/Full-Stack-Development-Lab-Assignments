import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  await Doctor.deleteMany({});
  await User.deleteMany({});
  await Appointment.deleteMany({});

  const doctors = await Doctor.insertMany([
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

  await User.create({
    name: "Admin",
    email: "admin@docbook.com",
    password: "admin123",
    role: "admin"
  });

  console.log(`Seeded ${doctors.length} doctors and admin user`);
  console.log("Admin login: admin@docbook.com / admin123");
  process.exit(0);
};

seed();

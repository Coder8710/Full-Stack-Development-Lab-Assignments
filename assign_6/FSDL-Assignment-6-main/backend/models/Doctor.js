import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    specialization: {
      type: String,
      required: true
    },
    experience: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      default: 4.0,
      min: 0,
      max: 5
    },
    image: {
      type: String,
      default: ""
    },
    availability: {
      type: Map,
      of: [String],
      default: function () {
        const defaultSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
        return {
          Monday: defaultSlots,
          Tuesday: defaultSlots,
          Wednesday: defaultSlots,
          Thursday: defaultSlots,
          Friday: defaultSlots,
          Saturday: ["09:00", "09:30", "10:00", "10:30", "11:00"]
        };
      }
    },
    consultationFee: {
      type: Number,
      default: 500
    }
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);

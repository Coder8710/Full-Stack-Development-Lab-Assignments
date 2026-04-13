import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/libs/mongo/mongodb";
import { verifyToken } from "@/libs/jwt/jwt";
import { randomUUID } from "crypto";

function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

function sanitize(str: string): string {
  if (typeof str !== "string") return "";
  return str.replace(/[<>"'&]/g, "").trim();
}

// GET /api/bookings — fetch history for the logged-in user
export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const bookings = db.collection("bookings");

  const history = await bookings
    .find({ userId: user.userId })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({ bookings: history }, { status: 200 });
}

// POST /api/bookings — create a new booking
export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const from = sanitize(body.from);
    const to = sanitize(body.to);
    const date = sanitize(body.date);
    const passengers = Number(body.passengers);
    const travelClass = sanitize(body.travelClass || "Economy");

    if (!from || !to || !date || !passengers) {
      return NextResponse.json({ message: "All booking fields are required" }, { status: 400 });
    }

    const bookingDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(bookingDate.getTime()) || bookingDate < today) {
      return NextResponse.json({ message: "Booking date must be a valid future date" }, { status: 400 });
    }

    if (passengers < 1 || passengers > 10) {
      return NextResponse.json({ message: "Passengers must be between 1 and 10" }, { status: 400 });
    }

    const validClasses = ["Economy", "Business", "First Class"];
    if (!validClasses.includes(travelClass)) {
      return NextResponse.json({ message: "Invalid travel class" }, { status: 400 });
    }

    const db = await getDb();
    const bookings = db.collection("bookings");

    const bookingRef = `TRV-${randomUUID().slice(0, 8).toUpperCase()}`;

    const booking = {
      userId: user.userId,
      userName: user.name,
      userEmail: user.email,
      from,
      to,
      date,
      passengers,
      travelClass,
      status: "Confirmed",
      bookingRef,
      createdAt: new Date(),
    };

    const result = await bookings.insertOne(booking);

    // Create notification for the user
    await db.collection("notifications").insertOne({
      userId: user.userId,
      title: "Booking Confirmed!",
      message: `Your trip from ${from} to ${to} on ${date} has been confirmed. Ref: ${bookingRef}`,
      read: false,
      createdAt: new Date(),
    });

    return NextResponse.json(
      { message: "Booking confirmed!", booking: { ...booking, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/bookings?id=xxx — cancel a booking
export async function DELETE(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Booking ID is required" }, { status: 400 });
    }

    const db = await getDb();
    const { ObjectId } = await import("mongodb");

    const booking = await db.collection("bookings").findOne({
      _id: new ObjectId(id),
      userId: user.userId,
    });

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    await db.collection("bookings").updateOne(
      { _id: new ObjectId(id), userId: user.userId },
      { $set: { status: "Cancelled", cancelledAt: new Date() } }
    );

    // Create cancellation notification
    await db.collection("notifications").insertOne({
      userId: user.userId,
      title: "Booking Cancelled",
      message: `Your trip from ${booking.from} to ${booking.to} (${booking.bookingRef}) has been cancelled.`,
      read: false,
      createdAt: new Date(),
    });

    return NextResponse.json({ message: "Booking cancelled" }, { status: 200 });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

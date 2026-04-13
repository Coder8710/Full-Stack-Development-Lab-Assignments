import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/libs/mongo/mongodb";
import { verifyToken } from "@/libs/jwt/jwt";

function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const bookings = db.collection("bookings");

  const now = new Date();

  const [totalBookings, upcomingTrips, pastTrips, totalPassengersAgg, recentBookings] =
    await Promise.all([
      bookings.countDocuments({ userId: user.userId }),
      bookings.countDocuments({ userId: user.userId, date: { $gte: now.toISOString().split("T")[0] }, status: "Confirmed" }),
      bookings.countDocuments({ userId: user.userId, date: { $lt: now.toISOString().split("T")[0] } }),
      bookings
        .aggregate([
          { $match: { userId: user.userId } },
          { $group: { _id: null, total: { $sum: "$passengers" } } },
        ])
        .toArray(),
      bookings.find({ userId: user.userId }).sort({ createdAt: -1 }).limit(5).toArray(),
    ]);

  const totalPassengers = totalPassengersAgg[0]?.total || 0;

  return NextResponse.json({
    stats: {
      totalBookings,
      upcomingTrips,
      pastTrips,
      totalPassengers,
    },
    recentBookings,
  });
}

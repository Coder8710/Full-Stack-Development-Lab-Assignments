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
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const db = await getDb();

  const [totalUsers, totalBookings, monthlyBookings, classDistribution, topRoutes] =
    await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("bookings").countDocuments(),
      db
        .collection("bookings")
        .aggregate([
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
          { $limit: 12 },
        ])
        .toArray(),
      db
        .collection("bookings")
        .aggregate([{ $group: { _id: "$travelClass", count: { $sum: 1 } } }])
        .toArray(),
      db
        .collection("bookings")
        .aggregate([
          { $group: { _id: { $concat: ["$from", " → ", "$to"] }, count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ])
        .toArray(),
    ]);

  return NextResponse.json({
    totalUsers,
    totalBookings,
    monthlyBookings: monthlyBookings.map((m) => ({
      month: `${m._id.year}-${String(m._id.month).padStart(2, "0")}`,
      count: m.count,
    })),
    classDistribution: classDistribution.map((c) => ({
      class: c._id,
      count: c.count,
    })),
    topRoutes: topRoutes.map((r) => ({
      route: r._id,
      count: r.count,
    })),
  });
}

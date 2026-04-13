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
  const notifications = await db
    .collection("notifications")
    .find({ userId: user.userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();

  const unreadCount = await db.collection("notifications").countDocuments({
    userId: user.userId,
    read: false,
  });

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  await db
    .collection("notifications")
    .updateMany({ userId: user.userId, read: false }, { $set: { read: true } });

  return NextResponse.json({ message: "All notifications marked as read" });
}

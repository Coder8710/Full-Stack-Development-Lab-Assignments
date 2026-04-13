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
  const users = await db
    .collection("users")
    .find({}, { projection: { password: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({ users });
}

export async function DELETE(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ message: "User ID is required" }, { status: 400 });
  }

  const db = await getDb();
  const { ObjectId } = await import("mongodb");

  await db.collection("users").deleteOne({ _id: new ObjectId(id) });
  await db.collection("bookings").deleteMany({ userId: id });

  return NextResponse.json({ message: "User and associated bookings deleted" });
}

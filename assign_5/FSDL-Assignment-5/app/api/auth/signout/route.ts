import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/libs/mongo/mongodb";
import { verifyToken } from "@/libs/jwt/jwt";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (token) {
    const user = verifyToken(token);
    if (user) {
      const db = await getDb();
      await db.collection("loginHistory").insertOne({
        userId: user.userId,
        email: user.email,
        ip: req.headers.get("x-forwarded-for") || "unknown",
        userAgent: req.headers.get("user-agent") || "unknown",
        action: "logout",
        createdAt: new Date(),
      });
    }
  }

  const response = NextResponse.json({ message: "Signed out" }, { status: 200 });
  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}

import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/libs/jwt/jwt";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  const user = verifyToken(token);
  return NextResponse.json({ user }, { status: 200 });
}

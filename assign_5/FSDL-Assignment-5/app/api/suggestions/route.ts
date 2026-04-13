import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/libs/mongo/mongodb";
import { verifyToken } from "@/libs/jwt/jwt";

function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

const SUGGESTIONS_DB: Record<string, string[]> = {
  "Mumbai": ["Goa", "Pune", "Udaipur", "Jaipur", "Kerala"],
  "Delhi": ["Jaipur", "Agra", "Shimla", "Manali", "Rishikesh"],
  "Bangalore": ["Coorg", "Ooty", "Mysore", "Hampi", "Munnar"],
  "Chennai": ["Pondicherry", "Kodaikanal", "Madurai", "Tirupati", "Munnar"],
  "Kolkata": ["Darjeeling", "Sikkim", "Puri", "Sundarbans", "Gangtok"],
  "Hyderabad": ["Vizag", "Tirupati", "Araku Valley", "Nagarjuna Sagar", "Warangal"],
};

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const bookings = await db
    .collection("bookings")
    .find({ userId: user.userId })
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray();

  const destinations = bookings.map((b) => b.to);
  const origins = bookings.map((b) => b.from);
  const classes = bookings.map((b) => b.travelClass);

  // Find most frequent destination
  const destCount: Record<string, number> = {};
  destinations.forEach((d) => {
    const key = d.toLowerCase();
    destCount[key] = (destCount[key] || 0) + 1;
  });

  const mostFrequent = Object.entries(destCount).sort((a, b) => b[1] - a[1])[0];

  const suggestions: { destination: string; reason: string; type: string }[] = [];

  // Suggest based on frequent destinations
  if (mostFrequent) {
    const cityName = mostFrequent[0].charAt(0).toUpperCase() + mostFrequent[0].slice(1);
    const related = SUGGESTIONS_DB[cityName] || [];
    related.forEach((dest) => {
      if (!destinations.map((d) => d.toLowerCase()).includes(dest.toLowerCase())) {
        suggestions.push({
          destination: dest,
          reason: `Based on your frequent trips to ${cityName}`,
          type: "similar",
        });
      }
    });
  }

  // Suggest upgrade based on class preference
  const classCount: Record<string, number> = {};
  classes.forEach((c) => {
    classCount[c] = (classCount[c] || 0) + 1;
  });

  if (classCount["Economy"] && classCount["Economy"] > 3) {
    suggestions.push({
      destination: "Any destination",
      reason: "You've booked Economy frequently. Try Business Class for a better experience!",
      type: "upgrade",
    });
  }

  // Suggest returning to frequent origin as destination
  const originCount: Record<string, number> = {};
  origins.forEach((o) => {
    const key = o.toLowerCase();
    originCount[key] = (originCount[key] || 0) + 1;
  });

  const mostFrequentOrigin = Object.entries(originCount).sort((a, b) => b[1] - a[1])[0];
  if (mostFrequentOrigin) {
    const cityName = mostFrequentOrigin[0].charAt(0).toUpperCase() + mostFrequentOrigin[0].slice(1);
    const related = SUGGESTIONS_DB[cityName] || [];
    related.slice(0, 3).forEach((dest) => {
      if (!suggestions.some((s) => s.destination === dest)) {
        suggestions.push({
          destination: dest,
          reason: `Popular destination near ${cityName} (your frequent origin)`,
          type: "trending",
        });
      }
    });
  }

  // Generic suggestions if no history
  if (suggestions.length === 0) {
    suggestions.push(
      { destination: "Goa", reason: "Popular beach destination", type: "trending" },
      { destination: "Jaipur", reason: "Rich cultural heritage", type: "trending" },
      { destination: "Manali", reason: "Perfect for adventure seekers", type: "trending" }
    );
  }

  return NextResponse.json({ suggestions: suggestions.slice(0, 6) });
}

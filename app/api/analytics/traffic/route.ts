import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  // Replace these with real queries from your analytics table or provider
  return NextResponse.json({
    pageViews: "12,480",
    uniqueVisitors: "3,920",
    avgDuration: "3m 18s",
    activeNow: "14",
  });
}
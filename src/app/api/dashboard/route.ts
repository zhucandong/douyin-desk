import { NextResponse } from "next/server";
import { getDashboard } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") || 30);
  const summary = await getDashboard([7, 30].includes(days) ? days : 30);
  return NextResponse.json(summary);
}

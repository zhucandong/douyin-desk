import { NextResponse } from "next/server";
import { listContents } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const accountId = searchParams.get("accountId") || undefined;
  const days = Number(searchParams.get("days") || 30);
  const contents = await listContents({ accountId, days });
  return NextResponse.json({ contents });
}

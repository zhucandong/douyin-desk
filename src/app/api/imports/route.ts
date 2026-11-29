import { NextResponse } from "next/server";
import { importMetricRows, listImportJobs, type ImportRow } from "@/lib/data";
import type { SourceType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const jobs = await listImportJobs();
  return NextResponse.json({ jobs });
}

export async function POST(request: Request) {
  const body = await request.json();
  const rows = Array.isArray(body?.rows) ? (body.rows as ImportRow[]) : [];
  const filename = String(body?.filename || "manual-import.csv");
  const mappedFields =
    body?.mappedFields && typeof body.mappedFields === "object"
      ? (body.mappedFields as Record<string, string>)
      : {};

  if (rows.length === 0) {
    return NextResponse.json({ error: "no rows" }, { status: 400 });
  }

  const normalized = rows.map((row) => ({
    ...row,
    source_type: row.source_type as SourceType | undefined,
    plays: Number(row.plays || 0),
    impressions: Number(row.impressions || 0),
    intent_leads: Number(row.intent_leads || 0),
    likes: Number(row.likes || 0),
    comments: Number(row.comments || 0),
    shares: Number(row.shares || 0),
    lead_count: Number(row.lead_count || 0),
  }));

  const job = await importMetricRows(normalized, filename, mappedFields);
  return NextResponse.json({ job }, { status: 201 });
}

import { NextResponse } from "next/server";
import { generateAndSaveWeeklyReport } from "@/lib/archive-weekly-report";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const saved = await generateAndSaveWeeklyReport();
    return NextResponse.json(saved);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to archive the weekly report.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}

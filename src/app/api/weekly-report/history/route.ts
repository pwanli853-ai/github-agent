import { NextResponse } from "next/server";
import { listArchivedWeeklyReports } from "@/lib/report-storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const reports = await listArchivedWeeklyReports();
    return NextResponse.json({ reports });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load archived weekly reports.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

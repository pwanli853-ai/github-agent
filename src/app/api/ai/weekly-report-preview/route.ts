import { NextResponse } from "next/server";
import { getWeeklyHotRepos } from "@/lib/github";
import { generateWeeklyReportPreview } from "@/lib/weekly-report-agent";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const repoResult = await getWeeklyHotRepos(5);
    const preview = await generateWeeklyReportPreview(repoResult.repos);

    return NextResponse.json({
      fetchedAt: repoResult.fetchedAt,
      query: repoResult.query,
      projectCount: repoResult.repos.length,
      preview,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate the weekly AI report preview.";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { getWeeklyHotRepos } from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getWeeklyHotRepos(10);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "抓取 GitHub 数据时发生未知错误。";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}

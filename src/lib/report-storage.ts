import { promises as fs } from "node:fs";
import path from "node:path";
import type { WeeklyRepo } from "@/lib/github";
import type { WeeklyReportPreview } from "@/lib/weekly-report-agent";

export type ArchivedWeeklyReport = {
  id: string;
  weekId: string;
  generatedAt: string;
  query: string;
  provider: string;
  model: string;
  repos: WeeklyRepo[];
  summary: WeeklyReportPreview;
};

export type ArchivedWeeklyReportMeta = Pick<
  ArchivedWeeklyReport,
  "id" | "weekId" | "generatedAt" | "provider" | "model" | "query"
> & {
  projectCount: number;
  jsonPath: string;
  markdownPath: string;
};

const REPORTS_DIR = path.join(process.cwd(), "data", "reports");

function getIsoWeekParts(date: Date) {
  const utcDate = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );

  return {
    year: utcDate.getUTCFullYear(),
    week: weekNo,
  };
}

export function getCurrentWeekId(date = new Date()) {
  const { year, week } = getIsoWeekParts(date);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function getReportFilePaths(id: string) {
  return {
    jsonPath: path.join(REPORTS_DIR, `${id}.json`),
    markdownPath: path.join(REPORTS_DIR, `${id}.md`),
  };
}

async function ensureReportsDir() {
  await fs.mkdir(REPORTS_DIR, { recursive: true });
}

function formatMarkdownReport(report: ArchivedWeeklyReport) {
  const lines = [
    `# GitHub Weekly Report - ${report.weekId}`,
    "",
    `- Generated at: ${report.generatedAt}`,
    `- Provider: ${report.provider}`,
    `- Model: ${report.model}`,
    `- Query: \`${report.query}\``,
    "",
    "## Weekly Overview",
    "",
    report.summary.weeklyOverview,
    "",
    "## Selection Logic",
    "",
    report.summary.selectionLogic,
    "",
    "## Top Projects",
    "",
  ];

  report.summary.projects.forEach((project, index) => {
    lines.push(`### ${index + 1}. ${project.fullName}`);
    lines.push("");
    lines.push(`- 一句话总结：${project.oneLineSummary}`);
    lines.push(`- 为什么值得关注：${project.whyItMatters}`);
    lines.push(`- 新手能学到什么：${project.beginnerTakeaway}`);
    lines.push(`- 技术标签：${project.techTags.join(" / ")}`);
    lines.push(`- 适用场景：${project.useCases.join(" / ")}`);
    lines.push("");
  });

  lines.push("## Raw Repository Snapshot", "");

  report.repos.forEach((repo, index) => {
    lines.push(`### Repo ${index + 1}: ${repo.fullName}`);
    lines.push("");
    lines.push(`- URL: ${repo.htmlUrl}`);
    lines.push(`- Stars: ${repo.stargazersCount}`);
    lines.push(`- Language: ${repo.language ?? "Unknown"}`);
    lines.push(`- Created At: ${repo.createdAt}`);
    lines.push(`- Description: ${repo.description}`);
    lines.push("");
  });

  return `${lines.join("\n").trim()}\n`;
}

function toMeta(report: ArchivedWeeklyReport): ArchivedWeeklyReportMeta {
  const { jsonPath, markdownPath } = getReportFilePaths(report.id);

  return {
    id: report.id,
    weekId: report.weekId,
    generatedAt: report.generatedAt,
    provider: report.provider,
    model: report.model,
    query: report.query,
    projectCount: report.repos.length,
    jsonPath,
    markdownPath,
  };
}

export async function saveArchivedWeeklyReport(report: ArchivedWeeklyReport) {
  await ensureReportsDir();

  const { jsonPath, markdownPath } = getReportFilePaths(report.id);
  await fs.writeFile(jsonPath, JSON.stringify(report, null, 2), "utf8");
  await fs.writeFile(markdownPath, formatMarkdownReport(report), "utf8");

  return toMeta(report);
}

async function readArchivedReport(filePath: string) {
  const content = await fs.readFile(filePath, "utf8");
  return JSON.parse(content) as ArchivedWeeklyReport;
}

export async function listArchivedWeeklyReports() {
  await ensureReportsDir();
  const entries = await fs.readdir(REPORTS_DIR, { withFileTypes: true });
  const jsonFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => path.join(REPORTS_DIR, entry.name));

  const reports = await Promise.all(
    jsonFiles.map(async (filePath) => readArchivedReport(filePath)),
  );

  return reports
    .sort((a, b) => b.generatedAt.localeCompare(a.generatedAt))
    .map((report) => toMeta(report));
}

export async function loadLatestArchivedWeeklyReport() {
  const reports = await listArchivedWeeklyReports();

  if (reports.length === 0) {
    return null;
  }

  const latest = reports[0];
  return readArchivedReport(latest.jsonPath);
}

export async function loadArchivedWeeklyReportById(id: string) {
  const { jsonPath } = getReportFilePaths(id);

  try {
    return await readArchivedReport(jsonPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

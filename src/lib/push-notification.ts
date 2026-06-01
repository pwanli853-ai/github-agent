import {
  loadArchivedWeeklyReportById,
  type ArchivedWeeklyReport,
} from "@/lib/report-storage";

function readEnvValue(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return undefined;
}

function getPushPlusToken() {
  return readEnvValue("PUSHPLUS_TOKEN");
}

export function isPushPlusEnabled() {
  return Boolean(getPushPlusToken());
}

function buildWechatMessage(report: ArchivedWeeklyReport) {
  const topProjects = report.summary.projects
    .slice(0, 5)
    .map((project, index) => `${index + 1}. ${project.fullName}`)
    .join("\n");

  const title = `GitHub 周报 ${report.weekId}`;
  const content = [
    "# GitHub Weekly Agent",
    "",
    `## ${report.weekId} 周报已生成`,
    "",
    `- 生成时间：${report.generatedAt}`,
    `- 模型：${report.model}`,
    `- 项目数：${report.repos.length}`,
    "",
    "## 本周总览",
    report.summary.weeklyOverview,
    "",
    "## Top 5 项目",
    topProjects,
    "",
    "## 入选逻辑",
    report.summary.selectionLogic,
  ].join("\n");

  return { title, content };
}

export async function sendWeeklyReportToWechat(reportId: string) {
  const token = getPushPlusToken();

  if (!token) {
    return {
      sent: false,
      reason: "missing_pushplus_token",
    } as const;
  }

  const report = await loadArchivedWeeklyReportById(reportId);

  if (!report) {
    throw new Error(
      `Cannot send notification because report ${reportId} was not found.`,
    );
  }

  const message = buildWechatMessage(report);
  const response = await fetch("https://www.pushplus.plus/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token,
      title: message.title,
      content: message.content,
      template: "markdown",
    }),
    cache: "no-store",
  });

  const data = (await response.json()) as {
    code?: number;
    msg?: string;
  };

  if (!response.ok || data.code !== 200) {
    throw new Error(
      `PushPlus notification failed: ${data.msg ?? `HTTP ${response.status}`}`,
    );
  }

  return {
    sent: true,
  } as const;
}

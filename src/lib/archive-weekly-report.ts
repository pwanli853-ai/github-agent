import { getWeeklyHotRepos } from "@/lib/github";
import { sendWeeklyReportToWechat } from "@/lib/push-notification";
import {
  getAiModelName,
  getAiProviderLabel,
  generateWeeklyReportPreview,
} from "@/lib/weekly-report-agent";
import {
  getCurrentWeekId,
  saveArchivedWeeklyReport,
  type ArchivedWeeklyReportMeta,
} from "@/lib/report-storage";

export async function generateAndSaveWeeklyReport(): Promise<ArchivedWeeklyReportMeta> {
  const repoResult = await getWeeklyHotRepos(10);
  const summary = await generateWeeklyReportPreview(repoResult.repos);
  const id = getCurrentWeekId(new Date());

  const saved = await saveArchivedWeeklyReport({
    id,
    weekId: id,
    generatedAt: new Date().toISOString(),
    query: repoResult.query,
    provider: getAiProviderLabel(),
    model: getAiModelName(),
    repos: repoResult.repos,
    summary,
  });

  await sendWeeklyReportToWechat(saved.id);

  return saved;
}

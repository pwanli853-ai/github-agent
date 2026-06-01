import Link from "next/link";
import {
  formatDate,
  formatStarCount,
  getWeeklyHotRepos,
  type WeeklyRepoResult,
} from "@/lib/github";
import { listArchivedWeeklyReports } from "@/lib/report-storage";
import { isPushPlusEnabled } from "@/lib/push-notification";
import {
  generateWeeklyReportPreview,
  getAiModelName,
  getAiProviderLabel,
  type WeeklyReportPreview,
} from "@/lib/weekly-report-agent";

export const dynamic = "force-dynamic";

type ErrorState = {
  error: string;
};

function isErrorState(value: WeeklyRepoResult | ErrorState): value is ErrorState {
  return "error" in value;
}

function isAiErrorState(
  value: WeeklyReportPreview | ErrorState | null,
): value is ErrorState {
  return value !== null && "error" in value;
}

export default async function Home() {
  const hasGitHubToken = Boolean(process.env.GITHUB_TOKEN);
  const hasAiKey = Boolean(
    process.env.DEEPSEEK_API_KEY ?? process.env.OPENAI_API_KEY,
  );
  const aiProviderLabel = getAiProviderLabel();
  const aiModelName = getAiModelName();
  const wechatPushEnabled = isPushPlusEnabled();
  const archivedReports = await listArchivedWeeklyReports().catch(() => []);

  const repoResult: WeeklyRepoResult | ErrorState = await getWeeklyHotRepos(10).catch(
    (error) => ({
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch GitHub repositories.",
    }),
  );

  const aiPreview: WeeklyReportPreview | ErrorState | null =
    hasAiKey && !isErrorState(repoResult)
      ? await generateWeeklyReportPreview(repoResult.repos.slice(0, 5)).catch(
          (error) => ({
            error:
              error instanceof Error
                ? error.message
                : "Failed to generate the AI weekly report preview.",
          }),
        )
      : null;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 md:px-10 md:py-14">
      <section className="overflow-hidden rounded-[32px] border border-line bg-card p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
        <div className="mb-6 inline-flex rounded-full bg-accent-soft px-4 py-2 text-sm font-medium text-accent">
          Step 5 · Weekly Report Product UI
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-5">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
              GitHub Weekly Agent
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-700 dark:text-slate-300 md:text-lg">
              The app now covers the full first loop of the product: fetch hot
              repositories from GitHub, summarize them with DeepSeek, archive
              the output, and browse saved reports from a dedicated history UI.
            </p>
            <div className="flex flex-wrap gap-3 text-sm font-medium">
              <span className="rounded-full border border-line bg-white/70 px-4 py-2 dark:bg-white/5">
                GitHub REST API
              </span>
              <span className="rounded-full border border-line bg-white/70 px-4 py-2 dark:bg-white/5">
                DeepSeek Chat API
              </span>
              <span className="rounded-full border border-line bg-white/70 px-4 py-2 dark:bg-white/5">
                Weekly archive
              </span>
            </div>
          </div>
          <div className="rounded-[28px] border border-line bg-slate-950 p-6 text-slate-100 shadow-inner">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-300">
              What You Built
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-300">
              <li>1. Fetch weekly hot GitHub repos</li>
              <li>2. Generate structured Chinese summaries with AI</li>
              <li>3. Save and browse weekly reports in the app</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="inline-flex rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
                href="/api/ai/weekly-report-preview"
                target="_blank"
                rel="noreferrer"
              >
                Open AI preview JSON
              </a>
              <Link
                className="inline-flex rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                href="/reports"
              >
                Open report archive
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <article className="rounded-[28px] border border-line bg-card p-6 backdrop-blur">
          <h2 className="text-2xl font-semibold">Setup status</h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>GitHub token: {hasGitHubToken ? "ready" : "missing"}</p>
            <p>AI key: {hasAiKey ? "ready" : "missing"}</p>
            <p>WeChat push: {wechatPushEnabled ? "ready" : "missing"}</p>
            <p>AI provider: {aiProviderLabel}</p>
            <p>AI model: {aiModelName}</p>
          </div>
        </article>

        <article className="rounded-[28px] border border-line bg-card p-6 backdrop-blur">
          <h2 className="text-2xl font-semibold">New surfaces</h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>`/reports`: browse the weekly archive as a product page.</p>
            <p>`/reports/[id]`: inspect one saved report in detail.</p>
            <p>
              `data/reports/*.json` and `data/reports/*.md`: portable artifacts
              you can use for demos and portfolio material.
            </p>
            <p>
              `PUSHPLUS_TOKEN`: lets the project send the weekly report summary
              to your WeChat after each archive run.
            </p>
          </div>
        </article>
      </section>

      <section className="rounded-[32px] border border-line bg-card p-8 backdrop-blur">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Weekly archive</h2>
            <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
              Each saved run writes one JSON snapshot and one Markdown report to
              the local `data/reports` folder.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <a
              className="rounded-full bg-accent px-4 py-2 font-medium text-white transition hover:opacity-90"
              href="/api/weekly-report/archive"
              target="_blank"
              rel="noreferrer"
            >
              Generate and save this week
            </a>
            <Link
              className="rounded-full border border-line px-4 py-2 font-medium transition hover:bg-white/70 dark:hover:bg-white/5"
              href="/reports"
            >
              Browse saved reports
            </Link>
          </div>
        </div>

        {archivedReports.length === 0 ? (
          <p className="mt-6 text-sm leading-7 text-slate-700 dark:text-slate-300">
            No archived weekly report has been saved yet. Open
            `/api/weekly-report/archive` once and the first snapshot will be
            created for you.
          </p>
        ) : (
          <div className="mt-6 grid gap-4">
            {archivedReports.slice(0, 3).map((report) => (
              <article
                key={report.id}
                className="rounded-[24px] border border-line bg-white/70 p-5 dark:bg-white/5"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{report.weekId}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                      Provider: {report.provider} · Model: {report.model} ·
                      Projects: {report.projectCount}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                      Query: <code>{report.query}</code>
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 md:items-end">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Saved at {formatDate(report.generatedAt)}
                    </p>
                    <Link
                      className="text-sm font-medium text-accent hover:underline"
                      href={`/reports/${report.id}`}
                    >
                      Open detail
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {isErrorState(repoResult) ? (
        <section className="rounded-[32px] border border-rose-200 bg-rose-50 p-8 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100">
          <h2 className="text-2xl font-semibold">GitHub fetch failed</h2>
          <p className="mt-4 text-sm leading-7">{repoResult.error}</p>
        </section>
      ) : (
        <>
          <section className="rounded-[32px] border border-line bg-card p-8 backdrop-blur">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Weekly candidate repos</h2>
                <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                  Fetched at {formatDate(repoResult.fetchedAt)} · Query:{" "}
                  <code>{repoResult.query}</code>
                </p>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                GitHub token used: {repoResult.usedToken ? "yes" : "no"}
              </p>
            </div>

            <div className="mt-6 grid gap-4">
              {repoResult.repos.map((repo, index) => (
                <article
                  key={repo.id}
                  className="rounded-[24px] border border-line bg-white/70 p-5 transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-white/5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                          TOP {index + 1}
                        </span>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {repo.owner.login}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">{repo.fullName}</h3>
                        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-700 dark:text-slate-300">
                          {repo.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-sm md:max-w-xs md:justify-end">
                      <span className="rounded-full border border-line px-3 py-1">
                        Star {formatStarCount(repo.stargazersCount)}
                      </span>
                      <span className="rounded-full border border-line px-3 py-1">
                        {repo.language ?? "Unknown"}
                      </span>
                      <span className="rounded-full border border-line px-3 py-1">
                        Created {formatDate(repo.createdAt)}
                      </span>
                    </div>
                  </div>

                  <a
                    className="mt-4 inline-flex text-sm font-medium text-accent hover:underline"
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open GitHub repository
                  </a>
                </article>
              ))}
            </div>
          </section>

          {!hasAiKey ? (
            <section className="rounded-[32px] border border-amber-200 bg-amber-50 p-8 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
              <h2 className="text-2xl font-semibold">DeepSeek key is still missing</h2>
              <div className="mt-4 space-y-3 text-sm leading-7">
                <p>Add this to your `.env.local` file:</p>
                <pre className="overflow-x-auto rounded-2xl bg-black/90 p-4 text-amber-100">
                  <code>DEEPSEEK_API_KEY=your_deepseek_api_key</code>
                </pre>
                <p>
                  Optional: add{" "}
                  <code>DEEPSEEK_MODEL=deepseek-v4-flash</code> if you want to
                  control the model explicitly.
                </p>
              </div>
            </section>
          ) : isAiErrorState(aiPreview) ? (
            <section className="rounded-[32px] border border-rose-200 bg-rose-50 p-8 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100">
              <h2 className="text-2xl font-semibold">AI preview failed</h2>
              <p className="mt-4 text-sm leading-7">{aiPreview.error}</p>
            </section>
          ) : aiPreview ? (
            <section className="rounded-[32px] border border-line bg-card p-8 backdrop-blur">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">AI weekly summary preview</h2>
                  <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    This preview summarizes the top 5 repositories in
                    structured Simplified Chinese.
                  </p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Provider: {aiProviderLabel} · Model: {aiModelName}
                </p>
              </div>

              <div className="mt-6 grid gap-6">
                <article className="rounded-[24px] border border-line bg-white/70 p-6 dark:bg-white/5">
                  <h3 className="text-lg font-semibold">本周总览</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    {aiPreview.weeklyOverview}
                  </p>
                  <h3 className="mt-6 text-lg font-semibold">入选逻辑</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    {aiPreview.selectionLogic}
                  </p>
                </article>

                <div className="grid gap-4">
                  {aiPreview.projects.map((project, index) => (
                    <article
                      key={`${project.fullName}-${index}`}
                      className="rounded-[24px] border border-line bg-white/70 p-6 dark:bg-white/5"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                          AI SUMMARY {index + 1}
                        </span>
                        <h3 className="text-lg font-semibold">{project.fullName}</h3>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
                        <strong>一句话总结：</strong>
                        {project.oneLineSummary}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                        <strong>为什么值得关注：</strong>
                        {project.whyItMatters}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                        <strong>新手能学到什么：</strong>
                        {project.beginnerTakeaway}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                        <strong>技术标签：</strong>
                        {project.techTags.join(" / ")}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                        <strong>适用场景：</strong>
                        {project.useCases.join(" / ")}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}

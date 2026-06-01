import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, formatStarCount } from "@/lib/github";
import { loadArchivedWeeklyReportById } from "@/lib/report-storage";

export const dynamic = "force-dynamic";

type ReportDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ReportDetailPage({
  params,
}: ReportDetailPageProps) {
  const { id } = await params;
  const report = await loadArchivedWeeklyReportById(id);

  if (!report) {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 md:px-10 md:py-14">
      <section className="rounded-[32px] border border-line bg-card p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="inline-flex rounded-full bg-accent-soft px-4 py-2 text-sm font-medium text-accent">
              {report.weekId}
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
              Saved Weekly Report
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-300">
              This is the detail view for one archived run. It combines the
              agent summary with the raw repository snapshot, which is exactly
              the kind of evidence you can show in a portfolio or interview.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:bg-white/70 dark:hover:bg-white/5"
              href="/reports"
            >
              Back to archive
            </Link>
            <Link
              className="rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:bg-white/70 dark:hover:bg-white/5"
              href="/"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[28px] border border-line bg-card p-6 backdrop-blur">
          <h2 className="text-2xl font-semibold">Report metadata</h2>
          <div className="mt-5 space-y-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>Saved at: {formatDate(report.generatedAt)}</p>
            <p>Provider: {report.provider}</p>
            <p>Model: {report.model}</p>
            <p>
              Query: <code>{report.query}</code>
            </p>
            <p>Projects captured: {report.repos.length}</p>
          </div>
        </article>

        <article className="rounded-[28px] border border-line bg-card p-6 backdrop-blur">
          <h2 className="text-2xl font-semibold">Agent summary</h2>
          <div className="mt-5 space-y-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                本周总览
              </h3>
              <p className="mt-2">{report.summary.weeklyOverview}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                入选逻辑
              </h3>
              <p className="mt-2">{report.summary.selectionLogic}</p>
            </div>
          </div>
        </article>
      </section>

      <section className="grid gap-4">
        {report.summary.projects.map((project, index) => {
          const rawRepo = report.repos.find(
            (repo) => repo.fullName === project.fullName,
          );

          return (
            <article
              key={`${project.fullName}-${index}`}
              className="rounded-[28px] border border-line bg-card p-6 backdrop-blur"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                      TOP {index + 1}
                    </span>
                    <h2 className="text-2xl font-semibold">{project.fullName}</h2>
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
                </div>

                {rawRepo ? (
                  <div className="rounded-[24px] border border-line bg-white/70 p-5 text-sm leading-7 dark:bg-white/5 md:max-w-sm">
                    <p>Stars: {formatStarCount(rawRepo.stargazersCount)}</p>
                    <p>Language: {rawRepo.language ?? "Unknown"}</p>
                    <p>Created: {formatDate(rawRepo.createdAt)}</p>
                    <p className="mt-2">{rawRepo.description}</p>
                    <a
                      className="mt-4 inline-flex font-medium text-accent hover:underline"
                      href={rawRepo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open GitHub repository
                    </a>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

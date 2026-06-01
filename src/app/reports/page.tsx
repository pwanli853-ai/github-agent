import Link from "next/link";
import { formatDate } from "@/lib/github";
import { listArchivedWeeklyReports } from "@/lib/report-storage";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const reports = await listArchivedWeeklyReports();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 md:px-10 md:py-14">
      <section className="rounded-[32px] border border-line bg-card p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
        <div className="mb-6 inline-flex rounded-full bg-accent-soft px-4 py-2 text-sm font-medium text-accent">
          Step 5 · Report History UI
        </div>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
              Weekly Report Archive
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-300">
              This page turns your saved files into a real product surface.
              Instead of digging through folders, you can browse past weeks,
              open a report detail page, and inspect what the agent generated.
            </p>
          </div>
          <Link
            className="inline-flex rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:bg-white/70 dark:hover:bg-white/5"
            href="/"
          >
            Back to dashboard
          </Link>
        </div>
      </section>

      {reports.length === 0 ? (
        <section className="rounded-[32px] border border-line bg-card p-8 backdrop-blur">
          <h2 className="text-2xl font-semibold">No reports yet</h2>
          <p className="mt-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
            Generate your first archive from the dashboard, then this page will
            list each saved week here.
          </p>
        </section>
      ) : (
        <section className="grid gap-4">
          {reports.map((report) => (
            <article
              key={report.id}
              className="rounded-[28px] border border-line bg-card p-6 backdrop-blur"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-medium text-accent">{report.weekId}</p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    {report.provider} · {report.model}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    Query: <code>{report.query}</code>
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    Projects captured: {report.projectCount}
                  </p>
                </div>
                <div className="flex flex-col gap-3 md:items-end">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Saved at {formatDate(report.generatedAt)}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                      href={`/reports/${report.id}`}
                    >
                      Open detail
                    </Link>
                    <a
                      className="rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:bg-white/70 dark:hover:bg-white/5"
                      href="/api/weekly-report/history"
                      target="_blank"
                      rel="noreferrer"
                    >
                      View JSON index
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

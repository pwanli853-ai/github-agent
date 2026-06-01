import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd());

  const { generateAndSaveWeeklyReport } = await import(
    "@/lib/archive-weekly-report"
  );
  const saved = await generateAndSaveWeeklyReport();

  console.log("Weekly report archived successfully.");
  console.log(JSON.stringify(saved, null, 2));
}

main().catch((error) => {
  const message =
    error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(message);
  process.exit(1);
});

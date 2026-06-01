# GitHub Weekly Agent

GitHub Weekly Agent is a Next.js application that collects trending open-source repositories from GitHub, summarizes them in Chinese with DeepSeek, archives the results, and displays weekly reports in a browsable web UI.

## Features

- Fetches repositories created in the last 7 days and ranks them by `stars`
- Generates structured Chinese summaries with DeepSeek
- Saves each weekly report as both `JSON` and `Markdown`
- Provides a dashboard plus archive/detail pages for report browsing
- Supports manual report generation and scheduled automation with GitHub Actions
- Optionally pushes weekly summaries to WeChat through PushPlus

## Tech Stack

- `Next.js 16`
- `TypeScript`
- `React 19`
- `GitHub REST API`
- `DeepSeek Chat API`
- `Zod`
- `GitHub Actions`

## Project Structure

```text
src/
  app/
    api/
    reports/
  lib/
    github.ts
    weekly-report-agent.ts
    report-storage.ts
    archive-weekly-report.ts
    push-notification.ts
scripts/
  archive-weekly-report.ts
data/
  reports/
.github/
  workflows/
```

## How It Works

1. Fetch candidate repositories from the GitHub Search API
2. Normalize repository metadata into the app's internal schema
3. Send repository data to DeepSeek for structured Chinese summaries
4. Validate the AI output and repair malformed JSON when needed
5. Save the report to `data/reports/*.json` and `data/reports/*.md`
6. Display the latest preview and archived reports in the web app
7. Optionally send the summary to WeChat through PushPlus

## Local Development

Install dependencies:

```bash
npm install
```

Create `.env.local`:

```env
GITHUB_TOKEN=your_github_token
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
PUSHPLUS_TOKEN=your_pushplus_token
```

Start the development server:

```bash
npm run dev
```

Open:

- `http://localhost:3000/`
- `http://localhost:3000/reports`

## Scripts

Start development:

```bash
npm run dev
```

Lint:

```bash
npm run lint
```

Generate and archive the current weekly report:

```bash
npm run archive:weekly
```

## Report Output

Reports are stored in:

- `data/reports/*.json`
- `data/reports/*.md`

You can browse them in the UI:

- `/reports`
- `/reports/[id]`

## GitHub Actions Automation

The repository includes:

- `.github/workflows/weekly-report.yml`

The workflow supports both:

- `workflow_dispatch`
- weekly scheduled execution

The current schedule is:

- `0 1 * * 1`

This corresponds to:

- `Monday 01:00 UTC`
- `Monday 09:00 China Standard Time`

### Required GitHub Actions Secrets

Add these secrets in your repository settings:

- `GITHUB_TOKEN_FOR_AGENT`
- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL`
- `DEEPSEEK_BASE_URL`
- `PUSHPLUS_TOKEN`

Recommended values:

- `DEEPSEEK_MODEL=deepseek-v4-flash`
- `DEEPSEEK_BASE_URL=https://api.deepseek.com`

## WeChat Push

The project supports optional WeChat notification delivery through PushPlus.

To enable it:

1. Create a PushPlus account
2. Get your PushPlus token
3. Set `PUSHPLUS_TOKEN` in `.env.local`
4. Add `PUSHPLUS_TOKEN` to GitHub Actions secrets if you want scheduled pushes

After that, every successful archive run can send a weekly summary to WeChat.

## Notes

- The current ranking rule is an MVP strategy: repositories created within the last 7 days, sorted by `stars`
- A future version can switch to a true "weekly star growth" ranking by storing daily snapshots
- AI output is validated and retried through a JSON-repair fallback to improve automation stability

## License

MIT

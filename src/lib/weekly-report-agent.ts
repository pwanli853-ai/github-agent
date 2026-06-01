import OpenAI from "openai";
import { z } from "zod";
import type { WeeklyRepo } from "@/lib/github";

const WeeklyReportPreviewSchema = z.object({
  weeklyOverview: z.string(),
  selectionLogic: z.string(),
  projects: z.array(
    z.object({
      fullName: z.string(),
      oneLineSummary: z.string(),
      whyItMatters: z.string(),
      beginnerTakeaway: z.string(),
      techTags: z.array(z.string()).max(5),
      useCases: z.array(z.string()).max(3),
    }),
  ),
});

export type WeeklyReportPreview = z.infer<typeof WeeklyReportPreviewSchema>;

let client: OpenAI | null = null;

function readEnvValue(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return undefined;
}

function getDeepSeekConfig() {
  const apiKey = readEnvValue("DEEPSEEK_API_KEY", "OPENAI_API_KEY");
  const model = getAiModelName();
  const baseURL = getAiBaseUrl();

  if (!apiKey) {
    throw new Error(
      "Missing DEEPSEEK_API_KEY in .env.local. You can also temporarily reuse OPENAI_API_KEY as a fallback variable name.",
    );
  }

  return { apiKey, model, baseURL };
}

function getDeepSeekClient() {
  const { apiKey, baseURL } = getDeepSeekConfig();

  if (!client) {
    client = new OpenAI({
      apiKey,
      baseURL,
    });
  }

  return client;
}

function buildRepoPrompt(repos: WeeklyRepo[]) {
  return repos.map((repo, index) => ({
    rank: index + 1,
    fullName: repo.fullName,
    description: repo.description,
    language: repo.language ?? "Unknown",
    stars: repo.stargazersCount,
    createdAt: repo.createdAt,
    updatedAt: repo.updatedAt,
    url: repo.htmlUrl,
  }));
}

function buildJsonPrompt(repoPayload: ReturnType<typeof buildRepoPrompt>) {
  return `Please generate a weekly GitHub report in simplified Chinese and return valid JSON only.

The output must be json and must follow this shape exactly:
{
  "weeklyOverview": "string",
  "selectionLogic": "string",
  "projects": [
    {
      "fullName": "string",
      "oneLineSummary": "string",
      "whyItMatters": "string",
      "beginnerTakeaway": "string",
      "techTags": ["string"],
      "useCases": ["string"]
    }
  ]
}

Requirements:
- Write in Simplified Chinese.
- Only use the repository data provided below.
- Do not invent README details, benchmarks, funding, adoption numbers, or release facts.
- Preserve each fullName exactly as provided.
- Keep the tone concise, practical, and beginner-friendly.
- Return valid json only, without markdown fences.

Repository data:
${JSON.stringify(repoPayload, null, 2)}`;
}

function parsePreviewJson(content: string) {
  const parsed = JSON.parse(content);
  return WeeklyReportPreviewSchema.parse(parsed);
}

async function repairPreviewJson(content: string) {
  const deepseek = getDeepSeekClient();
  const { model } = getDeepSeekConfig();

  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content:
          "You repair malformed JSON. Return valid JSON only. Do not add commentary or markdown fences.",
      },
      {
        role: "user",
        content: `Repair this JSON so it becomes valid and keeps the same meaning.

Return JSON only.

${content}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0,
    max_tokens: 2500,
    stream: false,
  });

  const repaired = completion.choices[0]?.message?.content;

  if (!repaired) {
    throw new Error("DeepSeek could not repair the malformed JSON output.");
  }

  return parsePreviewJson(repaired);
}

export function getAiProviderLabel() {
  return "DeepSeek API";
}

export function getAiModelName() {
  return readEnvValue("DEEPSEEK_MODEL", "OPENAI_MODEL") ?? "deepseek-v4-flash";
}

export function getAiBaseUrl() {
  return readEnvValue("DEEPSEEK_BASE_URL") ?? "https://api.deepseek.com";
}

export async function generateWeeklyReportPreview(
  repos: WeeklyRepo[],
): Promise<WeeklyReportPreview> {
  if (repos.length === 0) {
    throw new Error("No repositories were provided to the AI summary step.");
  }

  const deepseek = getDeepSeekClient();
  const { model } = getDeepSeekConfig();
  const repoPayload = buildRepoPrompt(repos);

  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content:
          "You are an AI analyst for open-source projects. You must answer in json.",
      },
      {
        role: "user",
        content: buildJsonPrompt(repoPayload),
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 2500,
    stream: false,
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error(
      "DeepSeek returned empty content. Try rerunning the request or simplifying the prompt.",
    );
  }

  try {
    return parsePreviewJson(content);
  } catch {
    return repairPreviewJson(content);
  }
}

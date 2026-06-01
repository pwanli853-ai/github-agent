const GITHUB_API_BASE = "https://api.github.com";

export type WeeklyRepo = {
  id: number;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  stargazersCount: number;
  language: string | null;
  createdAt: string;
  updatedAt: string;
  owner: {
    login: string;
    avatarUrl: string;
  };
};

type GitHubSearchResponse = {
  total_count: number;
  items: Array<{
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    stargazers_count: number;
    language: string | null;
    created_at: string;
    updated_at: string;
    owner: {
      login: string;
      avatar_url: string;
    };
  }>;
};

export type WeeklyRepoResult = {
  repos: WeeklyRepo[];
  query: string;
  fetchedAt: string;
  usedToken: boolean;
};

function daysAgoDate(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

function cleanText(text: string | null | undefined) {
  if (!text) {
    return "No repository description was provided.";
  }

  return text.replace(/\s+/g, " ").trim();
}

export async function getWeeklyHotRepos(limit = 10): Promise<WeeklyRepoResult> {
  const createdAfter = daysAgoDate(7);
  const query = `created:>=${createdAfter} stars:>20 fork:false archived:false`;
  const url = new URL(`${GITHUB_API_BASE}/search/repositories`);

  url.searchParams.set("q", query);
  url.searchParams.set("sort", "stars");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", String(limit));

  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "github-weekly-agent",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `GitHub API request failed (${response.status}): ${message || "Unknown error"}`,
    );
  }

  const data = (await response.json()) as GitHubSearchResponse;

  return {
    repos: data.items.map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: cleanText(repo.description),
      htmlUrl: repo.html_url,
      stargazersCount: repo.stargazers_count,
      language: repo.language,
      createdAt: repo.created_at,
      updatedAt: repo.updated_at,
      owner: {
        login: repo.owner.login,
        avatarUrl: repo.owner.avatar_url,
      },
    })),
    query,
    fetchedAt: new Date().toISOString(),
    usedToken: Boolean(token),
  };
}

export function formatStarCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

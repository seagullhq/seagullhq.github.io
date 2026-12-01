import { defineCollection } from "astro:content";
import { z } from "astro/zod";

const ORG = "seagullhq";

// Not shown on the site: the org profile repo and this site's own repo.
const HIDDEN = new Set([".github", `${ORG}.github.io`]);

const repoSchema = z.object({
    name: z.string(),
    description: z.string().nullable(),
    language: z.string().nullable(),
    stargazers_count: z.number(),
    html_url: z.url(),
    fork: z.boolean(),
    archived: z.boolean(),
    pushed_at: z.string(),
});

type Repo = z.infer<typeof repoSchema>;

const isListed = (repo: Repo) =>
    !repo.fork && !repo.archived && !HIDDEN.has(repo.name);

async function fetchRepos(): Promise<Repo[]> {
    const url = `https://api.github.com/orgs/${ORG}/repos?type=public&sort=pushed&per_page=100`;
    const response = await fetch(url);

    // Fail the build rather than deploy an empty list.
    if (!response.ok) {
        throw new Error(`GitHub API: ${response.status} ${response.statusText}`);
    }
    return response.json();
}

const repos = defineCollection({
    // Runs at build time.
    loader: async () =>
        (await fetchRepos())
            .filter(isListed)
            .map((repo) => ({ ...repo, id: repo.name })),
    schema: repoSchema,
});

export const collections = { repos };

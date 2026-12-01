import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const repoSchema = z.object({
	name: z.string(),
	description: z.string().nullable(),
	language: z.string().nullable(),
	stargazers_count: z.number(),
	html_url: z.string().url(),
	fork: z.boolean(),
	archived: z.boolean(),
	pushed_at: z.string(),
});

// Not shown on the site: the org profile repo and this site's own repo.
const hidden = ['.github', 'seagullhq.github.io'];

const repos = defineCollection({
	// Runs at build time. A failure fails the build, so an empty list is never deployed.
	loader: async () => {
		const response = await fetch(
			'https://api.github.com/orgs/seagullhq/repos?type=public&sort=pushed&per_page=100',
		);
		if (!response.ok) throw new Error(`GitHub API: ${response.status} ${response.statusText}`);
		return (await response.json())
			.filter((r: z.infer<typeof repoSchema>) => !r.fork && !r.archived && !hidden.includes(r.name))
			.map((r: z.infer<typeof repoSchema>) => ({ ...r, id: r.name }));
	},
	schema: repoSchema,
});

export const collections = { repos };

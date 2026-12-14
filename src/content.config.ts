import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
	// 記事は src/content/articles/<slug>/index.md に置く。id がそのまま slug になる。
	loader: glob({
		base: './src/content/articles',
		pattern: '*/index.{md,mdx}',
		generateId: ({ entry }) => entry.replace(/\/index\.mdx?$/, ''),
	}),
	schema: z.object({
		title: z.string().min(1),
		description: z.string().min(1),
		date: z.coerce.date(),
		updated: z.coerce.date().optional(),
		tags: z.array(z.string().min(1)).default([]),
		/** 大きいほど一覧の上に表示する。同じ値の記事どうしは日付の新しい順。 */
		priority: z.number().int().default(0),
		draft: z.boolean().default(false),
	}),
});

export const collections = { articles };

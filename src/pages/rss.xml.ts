import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { articleUrl, compareArticles, getArticles } from '../lib/articles';
import { SITE } from '../site.config';

export async function GET(context: APIContext) {
	// RSS は priority を無視して新着順に並べる
	const articles = (await getArticles())
		.filter((article) => !article.data.draft)
		.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || compareArticles(a, b));
	return rss({
		title: SITE.name,
		description: SITE.description,
		site: context.site!,
		items: articles.map((article) => ({
			title: article.data.title,
			description: article.data.description,
			pubDate: article.data.date,
			link: articleUrl(article),
			categories: article.data.tags,
		})),
	});
}

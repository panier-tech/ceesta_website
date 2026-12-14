import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'articles'>;

export interface Tag {
	slug: string;
	name: string;
	articles: Article[];
}

/** priority の大きい順 → 日付の新しい順 → slug 順 */
export function compareArticles(a: Article, b: Article) {
	return (
		b.data.priority - a.data.priority ||
		b.data.date.getTime() - a.data.date.getTime() ||
		a.id.localeCompare(b.id)
	);
}

/** 公開する記事を表示順で返す。下書きは開発サーバーでのみ含める。 */
export async function getArticles() {
	const articles = await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft);
	return articles.sort(compareArticles);
}

export function tagSlug(tag: string) {
	return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

/** タグごとの記事一覧を返す。表記ゆれで slug が衝突したらビルドを止める。 */
export async function getTags(): Promise<Tag[]> {
	const tags = new Map<string, Tag>();
	for (const article of await getArticles()) {
		for (const name of article.data.tags) {
			const slug = tagSlug(name);
			const tag = tags.get(slug) ?? { slug, name, articles: [] };
			if (tag.name !== name) {
				throw new Error(`Tag slug collision: "${tag.name}" and "${name}" both map to "${slug}".`);
			}
			tag.articles.push(article);
			tags.set(slug, tag);
		}
	}
	return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name, 'ja'));
}

export const articleUrl = (article: Article) => `/articles/${article.id}/`;
export const tagUrl = (tag: string) => `/tags/${tagSlug(tag)}/`;

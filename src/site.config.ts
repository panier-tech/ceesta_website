export const SITE = {
	name: 'ceesta.net',
	url: 'https://ceesta.net',
	tagline: '創る、繋げる。',
	description: 'ceesta が学んだことや取り組んだことを記録するサイトです。',
	author: 'ceesta',
	nav: [
		{ href: '/', label: 'HOME', caption: 'ホーム' },
		{ href: '/tags/', label: 'TAGS', caption: 'タグ一覧' },
		{ href: '/about/', label: 'ABOUT', caption: '自己紹介' },
	],
} as const;

/** パンくずリストの1項目。href を省略すると現在のページとして表示する。 */
export interface Crumb {
	label: string;
	href?: string;
}

export const HOME_CRUMB: Crumb = { label: 'HOME', href: '/' };

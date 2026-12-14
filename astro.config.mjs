import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import { articleMedia } from './src/integrations/article-media.ts';
import { remarkVideo } from './src/plugins/remark-video.ts';
import { copyButton } from './src/plugins/shiki-copy-button.ts';

export default defineConfig({
	site: 'https://ceesta.net',
	trailingSlash: 'always',
	// コンポーネントの scoped style に詳細度を足さない（グローバル CSS と同じ詳細度で比較される）
	scopedStyleStrategy: 'where',
	integrations: [sitemap(), articleMedia()],
	markdown: {
		processor: unified({ remarkPlugins: [remarkVideo] }),
		shikiConfig: {
			theme: 'github-dark',
			transformers: [copyButton()],
		},
	},
});

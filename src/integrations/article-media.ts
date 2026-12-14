import type { AstroIntegration } from 'astro';
import { createReadStream } from 'node:fs';
import { copyFile, mkdir, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MEDIA_TYPES: Record<string, string> = {
	mp4: 'video/mp4',
	webm: 'video/webm',
	mov: 'video/quicktime',
};
const MEDIA_EXT = new RegExp(`\\.(${Object.keys(MEDIA_TYPES).join('|')})$`, 'i');

/**
 * 記事フォルダ内の動画を /articles/<slug>/<file> で配信する。
 * 画像は astro:assets が処理するが、動画は対象外なのでここで扱う。
 * これにより記事本文から `./demo.mp4` と相対パスで参照できる。
 */
export function articleMedia(): AstroIntegration {
	let articlesDir = '';

	return {
		name: 'article-media',
		hooks: {
			'astro:config:setup': ({ config }) => {
				articlesDir = fileURLToPath(new URL('content/articles/', config.srcDir));
			},
			'astro:server:setup': ({ server }) => {
				server.middlewares.use(async (req, res, next) => {
					const match = decodeURI(req.url ?? '').match(/^\/articles\/([^/]+)\/([^/?#]+)/);
					if (!match || !MEDIA_EXT.test(match[2])) return next();
					const file = join(articlesDir, match[1], match[2]);
					const info = await stat(file).catch(() => null);
					if (!info?.isFile()) return next();
					const ext = match[2].split('.').pop()!.toLowerCase();
					res.setHeader('Content-Type', MEDIA_TYPES[ext]);
					res.setHeader('Content-Length', info.size);
					createReadStream(file).pipe(res);
				});
			},
			'astro:build:done': async ({ dir, logger }) => {
				for (const slug of await readdir(articlesDir)) {
					const files = await readdir(join(articlesDir, slug)).catch(() => []);
					for (const name of files.filter((f) => MEDIA_EXT.test(f))) {
						const outDir = fileURLToPath(new URL(`articles/${slug}/`, dir));
						await mkdir(outDir, { recursive: true });
						await copyFile(join(articlesDir, slug, name), join(outDir, name));
						logger.info(`articles/${slug}/${name}`);
					}
				}
			},
		},
	};
}

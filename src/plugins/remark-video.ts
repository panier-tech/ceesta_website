import type { Image, Root } from 'mdast';
import { visit } from 'unist-util-visit';

export const VIDEO_EXT = /\.(mp4|webm|mov)(?:[?#]|$)/i;

/**
 * `![説明](./demo.mp4)` を <video> に変換する。
 * 画像として処理される前に mdast の段階で置き換え、HTML 文字列ではなく hast 要素として出力する。
 * 相対パスの動画ファイルは integrations/article-media.ts が記事 URL の下に配信する。
 */
export function remarkVideo() {
	return (tree: Root) => {
		visit(tree, 'image', (node: Image, index, parent) => {
			if (!parent || index === undefined || !VIDEO_EXT.test(node.url)) return;
			parent.children[index] = {
				type: 'articleVideo',
				data: {
					hName: 'video',
					hProperties: {
						src: node.url,
						controls: true,
						playsInline: true,
						preload: 'metadata',
						...(node.alt ? { ariaLabel: node.alt } : {}),
					},
				},
			} as unknown as Image;
		});
	};
}

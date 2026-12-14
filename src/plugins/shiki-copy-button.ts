import type { ShikiTransformer } from 'shiki';

/** コードブロックにコピーボタンをビルド時に埋め込む。クリック処理は components/CopyCode.astro。 */
export function copyButton(): ShikiTransformer {
	return {
		name: 'copy-button',
		pre(node) {
			this.addClassToHast(node, 'copyable-code');
			node.children.push({
				type: 'element',
				tagName: 'button',
				properties: { type: 'button', className: ['copy-code'], ariaLabel: 'コードをコピー' },
				children: [{ type: 'text', value: 'コピー' }],
			});
		},
	};
}

## Development

- 構成と記事の書き方は README.md を参照する。
- 既存構成を確認してから編集し、不要な依存や機能を追加しない。
- 見た目を変える変更は、事前に確認を取る。
- 依存を追加・更新するときは、AVX2 のない CPU（Sandy Bridge）でも動くかを確かめる。Astro 7 と `@astrojs/compiler-rs` 系のパッケージは動かない（issue #1）。
- 色や余白は `src/styles/tokens.css` の CSS 変数で管理する。コンポーネント固有のスタイルは各 `.astro` の scoped `<style>` に置く。
- scoped style は `:where()` 方式なので詳細度が増えない。グローバル CSS の要素セレクタと衝突しないよう、`.parent h2` のようにクラスを起点に書く。
- 記事本文は `src/content/articles/<slug>/index.md` に置き、レイアウトへ埋め込まない。
- 変更後は `npm run check` と `npm run build` を実行する。実行できない場合は理由を報告する。
- 大きな仕様変更や保留事項の確定を独断で行わない。

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

- [Routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Styling](https://docs.astro.build/en/guides/styling/)

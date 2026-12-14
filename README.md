# ceesta.net

Astro で生成する ceesta の個人サイトです。記事は Markdown で管理し、GitHub Pages で公開します。

## 必要な環境

- Node.js 22.22 以降
- npm

> Astro は 6 系に固定しています。Astro 7 は AVX2 のない CPU（Sandy Bridge など）で `Illegal instruction` になります（#1）。

## コマンド

```sh
npm ci
npm run dev      # http://localhost:4321/ （下書きも表示される）
npm run check    # Content Collections の同期と TypeScript の型チェック
npm run build    # dist/ に出力
npm run preview
```

## 記事の追加

`src/content/articles/<slug>/index.md` を作ります。フォルダ名がそのまま `/articles/<slug>/` の URL になります。画像や動画は同じフォルダに置き、相対パスで参照します。

```text
src/content/articles/
└── my-article/
    ├── index.md
    ├── diagram.png
    └── demo.mp4
```

```markdown
---
title: "記事タイトル"
description: "一覧に表示する短い紹介文。"
date: 2026-12-14
updated: 2026-12-20   # 任意
tags:
  - Linux
priority: 0           # 任意。大きいほど一覧の上に出る
draft: false          # true なら本番では出力しない
---

## はじめに

本文は H2 から書き始めます。

![図の説明](./diagram.png)
![動画の説明](./demo.mp4)
```

- 必須項目は `title`・`description`・`date` です。
- 一覧は **`priority` の大きい順 → `date` の新しい順 → slug 順** に並びます。普段は `priority` を書かなくてよく、上に固定したい記事だけ `priority: 10` などとします。RSS は `priority` を無視して新着順です。
- `.mp4`・`.webm`・`.mov` を画像記法で書くと `<video>` になります。
- タグは `Artix Linux` → `/tags/artix-linux/` のように URL 化されます。表記ゆれで URL が衝突するとビルドが止まります。

固定ページ（プロフィールなど）は `src/pages/*.md` に Markdown で書けます（`layout: ../layouts/MarkdownPage.astro`）。

## 構成

```text
src/
├── site.config.ts          サイト名・ナビゲーション・著者などの定数
├── content.config.ts       記事の frontmatter スキーマ
├── lib/articles.ts         記事・タグの取得と並び順
├── plugins/                Markdown 拡張（動画、コードのコピーボタン）
├── integrations/           記事フォルダの動画を配信・出力する
├── components/  layouts/  pages/
└── styles/                 tokens（色・余白） / base / prose（記事本文）
```

コンポーネント固有のスタイルは各 `.astro` の `<style>` に書きます。色や余白は `src/styles/tokens.css` の CSS 変数を使います。

## 公開

`main` への push で `.github/workflows/deploy.yml` がビルドし、GitHub Pages にデプロイします。リポジトリの Settings → Pages で Source を GitHub Actions にしておきます。`sitemap-index.xml` と `rss.xml` も一緒に出力されます。

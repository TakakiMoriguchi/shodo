# Changelog

このプロジェクトの主な変更点を記録します。
フォーマットは [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に、
バージョニングは [Semantic Versioning](https://semver.org/lang/ja/) に従います。

## [Unreleased]

## [0.1.0] - 2026-07-21

初回リリース（初期構想 / プロトタイプ）。

### Added
- ゼロ依存・極小（フル機能でも gzip 約 3.6KB）のリッチテキストエディタコア。
- 素の `<textarea>` ベースのエディタ `mountEditor(container, options)`（`EditorHandle` を返す）。
- 2 つのフレーバー（実装時に 1 つ選ぶ / 実行時切替なし）。
  - **Easy**: 開始/終了タグで囲む統一マークアップ（例 `<太字>...</太字>`、ネスト可）。ツールバー付き。
  - **Markdown**: 標準的な Markdown。プロ向けでツールバーを持たない（textarea に直接記述）。
- `toHTML(source, lang?)` / `markdownToHTML(source)`（XSS 安全。`javascript:` 等の危険 URL を無効化）。
- 多言語対応: `lang`（`'ja'` | `'en'` | 独自 `Locale`）でタグ名・UI ラベルを切り替え。
  - 組み込みは日英のみ。他言語はホストが `Locale` を渡す（バンドルを小さく保つ）。
- 画像はホスト委譲（`onImageUpload(file) => Promise<url>`、アップ中は `blob:` プレースホルダ）。
- Vite Playground（Easy/Markdown、PC・スマホ幅の入力画面を並べて表示、言語切替）。
- npm 配布設定（`tsc` のみでビルド、ESM + 型定義を `dist/` に出力）。
- ドキュメント: README、`AGENTS.md`（実装ガイド）、`docs/adr-0001-initial-concept.md`（設計思想）、`LICENSE`（MIT）。

[Unreleased]: https://github.com/TakakiMoriguchi/shodo/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/TakakiMoriguchi/shodo/releases/tag/v0.1.0

# AGENTS.md

AI エージェント／コントリビューター向けの実装ガイド。**Shodo** に変更を加える前に必ず読むこと。
このファイルは「何を・なぜ・どう作るか」を短くまとめたもの。詳細な設計判断は
[`docs/adr-0001-initial-concept.md`](docs/adr-0001-initial-concept.md)（ADR-0001）が最終的な根拠。

## これは何か

- **Shodo** = 小さな・ゼロ依存・初心者フレンドリーなリッチテキストエディタ。
- 素の `<textarea>` を編集面に使い、**記号（マークアップ）はユーザーに見せる**。
- `npm` 配布・フレームワーク非依存（DOM に mount するだけ。React/Vue 等はホスト側で薄く包む）。
- **フル機能でも gzip 約 3.6KB / ゼロ依存**。この「極小」を壊す変更は原則入れない。

## 破ってはいけない原則（Design Guardrails）

PR / 変更がこれらに反する場合は、設計思想に合わないので**採用しない**（ADR-0001 と対応）。

1. **ゼロ依存**。ランタイム依存を足さない。devDependencies も最小限（現状 typescript / vite / vitest のみ）。
2. **contentEditable を使わない**。編集面は必ず `<textarea>`。選択・カーソル・IME は textarea 標準に委ねる。
3. **記号は隠さない**。source（＝保存データ）はユーザーが読めるマークアップのまま。WYSIWYG 化しない。
4. **source が主データ、HTML は派生物**。表示は `toHTML(source)` で生成。ライブラリは**プレビュー画面を持たない**（ホストが表示する）。
5. **フレーバーは実装時に 1 つ選ぶ**。実行時切替や記法間変換（Easy⇔Markdown）は作らない。
6. **アイコンではなくテキストラベル**。フォント/SVG 依存を避ける（グループ見出しの絵文字マーカー 1 つだけ例外）。
7. **プレーン CSS**。CSS-in-JS 不使用。ダーク/ライトテーマ非対応。
8. **モダンブラウザ限定**（IE 非対応、ポリフィルを持たない）。
9. **非対応と決めたもの**: Undo/Redo（textarea 標準に委譲）、貼り付けの正規化/サニタイズ、ARIA/キーボード/スクリーンリーダー、RTL。
10. **XSS 安全**を維持する。テキストはエスケープ、`javascript:` 等の危険 URL は無効化（`toHtml.ts` の `safeUrl` / `escapeHtml`）。

## アーキテクチャ / ファイルマップ

コアはすべて `src/core/`。フレームワーク非依存。

| ファイル | 役割 |
|---|---|
| `index.ts` | 公開 API の barrel（ここに export を集約） |
| `editor.ts` | `mountEditor(container, options)`。textarea + ツールバーを DOM に描画。`EditorHandle` を返す |
| `flavors.ts` | `getFlavor(name, lang)`。Easy/Markdown のツールバー構成と `toHTML` をまとめる |
| `toHtml.ts` | Easy 記法 `toHTML(source, lang?)`。スタック式パーサ。XSS 安全 |
| `markdownToHtml.ts` | `markdownToHTML(source)`。ゼロ依存の最小 Markdown → HTML（言語非依存） |
| `tags.ts` | `buildEasyTagSet(locale)`。Locale から Easy 記法の解析マップを生成。`BLOCK_TAGS` |
| `locales.ts` | `Locale` 型・組み込み `ja`/`en`・`resolveLocale`。多言語の中心 |
| `types.ts` | `EditorCommands` / `ButtonDef` / `ButtonGroup` / `Flavor` |
| `*.test.ts` | Vitest 単体テスト（変換は純粋な文字列→文字列なので DOM 不要） |

`playground/` は Vite の動作確認用（配布物には含めない）。

## 公開 API

```ts
import { mountEditor, toHTML, markdownToHTML } from 'shodo';

const handle = mountEditor(container, {
  flavor: 'easy',   // 'easy' | 'markdown'（既定 'easy'）
  lang: 'ja',       // 'ja' | 'en' | 独自 Locale（既定 'ja'）
  initialValue: '',
  onImageUpload: async (file) => '...url...', // 画像はホストに委譲
  onChange: (source) => {},
});
handle.getSource();  // 保存する値（source）
handle.setSource(s);
handle.toHTML();     // 表示用 HTML
handle.destroy();

toHTML('<太字>あ</太字>');       // => '<strong>あ</strong>'
toHTML('<bold>a</bold>', 'en');  // => '<strong>a</strong>'
markdownToHTML('**あ**');        // => '<p><strong>あ</strong></p>'
```

## フレーバー

- **Easy**: 開始/終了タグで囲む統一マークアップ（例 `<太字>...</太字>`、ネスト可）。初心者向け。ツールバーあり。
- **Markdown**: 標準的な Markdown。プロ向けで**ツールバーを持たない**（textarea に直接書く）。記法は**言語非依存**。

## 多言語（i18n）

- Easy はタグ名も UI ラベルも `lang` で切り替える。**source は言語依存**（`<太字>` と `<bold>`）。**1 アプリ 1 言語**で使う前提。
- **組み込みは `ja` / `en` の 2 つだけ**（バンドルを小さく保つ）。**他言語はホストが `Locale` オブジェクトを渡す**（コアに載せない）。
- 言語を増やす作業は、原則 `locales.ts` に手を入れず、ホスト側 `Locale` で対応する（組み込み追加は要 ADR 相談）。
- HTML 要素名（`strong`/`ul` 等）と画像属性（`src`/`alt`）は技術要素として固定（言語非依存）。

新機能（新しい装飾など）を Easy に足すときは:
1. `locales.ts` の `Locale` 型に項目を足し、`ja`/`en` 両方を埋める。
2. `tags.ts` の `buildEasyTagSet` に HTML マッピングを足す。
3. `flavors.ts` の Easy ツールバーにボタンを足す。
4. `toHtml.ts` は基本 `buildEasyTagSet` の結果で動くので、特殊タグ（画像/リンクのような属性処理）だけ個別対応。
5. テストを `src/core/*.test.ts` に追加。

## 開発コマンド

```bash
npm install       # 初回のみ
npm run dev       # Vite Playground（http://localhost:5173/）
npm test          # Vitest（変換関数の単体テスト）
npm run typecheck # tsc --noEmit
npm run build     # dist/ に ESM + .d.ts を出力（バンドラー不要、tsc のみ）
```

## コーディング規約 / 注意点

- **import は `.js` 拡張子で書く**（TypeScript の Bundler 解決 + tsc 出力の都合）。例: `import { x } from './tags.js'`。
- **公開 API を増やしたら `index.ts` に export を追加**する。
- `.map((): ButtonDef => ...)` のように、コールバックの戻り型を明示する（暗黙 any を避ける）。
- 変更後は必ず **`npm run typecheck` と `npm test`** を通す。パーサを触ったら該当テストを追加/更新。
- コメントは「なぜ」を最小限に。自明なコードにコメントを足さない。
- ドキュメントは **README（利用者向け）** と **この AGENTS.md（実装者/AI 向け）**、判断根拠は **ADR-0001**。設計に関わる変更は ADR も更新する。

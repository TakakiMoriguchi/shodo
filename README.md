# Shodo

小さな・ゼロ依存・初心者フレンドリーなリッチテキストエディタ（**初期構想 / プロトタイプ段階**）。

- 設計思想は [`docs/adr-0001-initial-concept.md`](docs/adr-0001-initial-concept.md) を参照
- 実装ガイド（AI/コントリビューター向け）は [`AGENTS.md`](AGENTS.md) を参照

## 特徴（方針）

- **ゼロ依存**・**極小**・**Web 標準**（素の `<textarea>` を使い、contentEditable を使わない）
  - **フル機能でも gzip 約 3.6KB**（ゼロ依存）。tree-shaking で `toHTML` だけなら約 1.8KB、Markdown だけなら約 0.6KB
- 記号が見える 2 つのフレーバー（実装時に 1 つ選ぶ / 実行時切替なし）
  - **Easy 記法**: 開始/終了タグで囲む統一マークアップ（例 `<太字>...</太字>`、ネストも `<赤><小>...</小></赤>`）
  - **Markdown 記法**: 標準的な Markdown（プロ向け。ツールバーを持たず textarea に直接書く）
- 保存は source、表示は `toHTML(source)` で生成（プレビュー画面はライブラリに持たせない）

## 開発中の確認方法

```bash
npm install       # 初回のみ（devDependencies を入れる）

npm run dev       # Vite の Playground を起動（http://localhost:5173/。Easy / Markdown 両方を表示）
npm test          # パーサ（toHTML / markdownToHTML）の単体テストを実行
npm run typecheck # 型チェック（tsc --noEmit）
npm run build     # 配布物を生成（dist/ に .js と .d.ts を出力）
```

- **Playground**（`playground/`）: 実際にエディタを触り、`toHTML()` の結果をライブ表示して手で確認する。
- **単体テスト**（`src/core/*.test.ts`）: 変換関数は純粋な文字列→文字列なので DOM 不要でテストできる。
- **ビルド**: バンドラー不要。`tsc` だけで `src/core/` を `dist/`（ESM + 型定義）に出力する。

## インストール（利用側）

```bash
npm install shodo
```

```ts
import { mountEditor } from 'shodo';
```

## フレームワークでの利用例

コアはフレームワーク非依存（DOM に mount するだけ）。各フレームワークからは
「マウント / アンマウント」と「`onChange` で source を受け取る」だけで使えます。
※パッケージ公開後は `import { mountEditor } from 'shodo'` を想定。

### Vanilla JS

```html
<div id="editor"></div>
<script type="module">
  import { mountEditor } from 'shodo';

  const handle = mountEditor(document.getElementById('editor'), {
    flavor: 'easy', // 'easy' | 'markdown'（既定 'easy'）
    initialValue: '<太字>こんにちは</太字>',
    onImageUpload: async (file) => await uploadAndGetUrl(file),
    onChange: (source) => console.log(source),
  });

  // 保存: handle.getSource() / 表示用 HTML: handle.toHTML()
</script>
```

### React

```tsx
import { useEffect, useRef } from 'react';
import { mountEditor, type EditorHandle } from 'shodo';

export function Editor({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (source: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const handleRef = useRef<EditorHandle | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const handle = mountEditor(ref.current, {
      flavor: 'markdown',
      initialValue: value,
      onImageUpload: async (file) => await uploadAndGetUrl(file),
      onChange,
    });
    handleRef.current = handle;
    return () => handle.destroy();
  }, []); // マウント時のみ

  return <div ref={ref} />;
}
```

### Vue 3

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { mountEditor, type EditorHandle } from 'shodo';

const el = ref<HTMLElement | null>(null);
const emit = defineEmits<{ (e: 'change', source: string): void }>();
let handle: EditorHandle | null = null;

onMounted(() => {
  if (!el.value) return;
  handle = mountEditor(el.value, {
    flavor: 'easy',
    onImageUpload: async (file) => await uploadAndGetUrl(file),
    onChange: (source) => emit('change', source),
  });
});

onBeforeUnmount(() => handle?.destroy());
</script>

<template>
  <div ref="el" />
</template>
```

## コア API

```ts
import { mountEditor, toHTML, markdownToHTML } from 'shodo';

const handle = mountEditor(container, {
  flavor: 'easy',        // 'easy' | 'markdown'
  lang: 'ja',            // 'ja' | 'en' | 独自 Locale（既定 'ja'）
  initialValue: '...',
  onImageUpload: async (file) => '...url...', // 画像はホストに委譲
  onChange: (source) => {},
});

handle.getSource();  // 保存する値（source）
handle.setSource(s); // source を差し替え
handle.toHTML();     // 表示用の HTML（派生物）
handle.destroy();    // 破棄

// エディタなしで変換だけしたい場合（lang を合わせる）
toHTML('<太字>あ</太字>');          // => '<strong>あ</strong>'
toHTML('<bold>a</bold>', 'en');     // => '<strong>a</strong>'
markdownToHTML('**あ**');           // => '<p><strong>あ</strong></p>'
```

## 多言語（i18n）

Easy フレーバーは「記号が見える統一タグ」なので、**タグ名も UI ラベルも言語で切り替えます**。
`lang` に言語を渡すと、その言語のタグ（例: `<太字>` / `<bold>`）で入出力します。

```ts
mountEditor(el, { flavor: 'easy', lang: 'en' }); // Bold / Red … 英語タグ & ラベル
```

- 組み込みは **日本語 `'ja'` と英語 `'en'` の 2 つだけ**（バンドルを小さく保つため）
- **それ以外の言語はホストが `Locale` オブジェクトを渡す**（コアには載らない）

```ts
import { mountEditor, en, type Locale } from 'shodo';

const fr: Locale = { ...en, code: 'fr', bold: { tag: 'gras', label: 'Gras' } /* ...上書き... */ };
mountEditor(el, { flavor: 'easy', lang: fr });
toHTML('<gras>a</gras>', fr); // => '<strong>a</strong>'
```

> **注意**: `lang` を変えると source のタグ名が変わります。保存データは言語依存なので、**1 アプリ 1 言語**で使ってください（`toHTML` にも同じ `lang` を渡す）。Markdown フレーバーは記法が言語非依存なので `lang` の影響を受けません。

## ライセンス

[MIT](LICENSE)

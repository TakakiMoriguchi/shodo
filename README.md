# Shodo

小さな・ゼロ依存・初心者フレンドリーなリッチテキストエディタ（**初期構想 / プロトタイプ段階**）。

- 設計思想は [`docs/adr-0001-initial-concept.md`](docs/adr-0001-initial-concept.md) を参照

## 特徴（方針）

- **ゼロ依存**・**極小**・**Web 標準**（素の `<textarea>` を使い、contentEditable を使わない）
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
  initialValue: '...',
  onImageUpload: async (file) => '...url...', // 画像はホストに委譲
  onChange: (source) => {},
});

handle.getSource();  // 保存する値（source）
handle.setSource(s); // source を差し替え
handle.toHTML();     // 表示用の HTML（派生物）
handle.destroy();    // 破棄

// エディタなしで変換だけしたい場合
toHTML('<太字>あ</太字>');          // => '<strong>あ</strong>'
markdownToHTML('**あ**');           // => '<p><strong>あ</strong></p>'
```

## ライセンス

MIT

/**
 * 言語（locale）定義（多言語対応 / ADR）。
 *
 * Easy フレーバーは「記号が見える統一タグ」なので、英語話者に日本語タグ（例 <太字>）が
 * 出ると違和感がある。そこで **タグ名・UI ラベルの両方**を言語ごとに切り替える。
 * その結果 source（保存データ）は言語依存になる（1 アプリ 1 言語で使う想定）。
 */

/** 大きさ 1 つ分の定義（key は言語非依存の識別子） */
export interface SizeDef {
  key: string;
  /** source に現れるタグ名（言語依存） */
  tag: string;
  /** ツールバーに出すラベル（言語依存） */
  label: string;
  /** 生成する font-size */
  size: string;
}

/** 色 1 つ分の定義 */
export interface ColorDef {
  key: string;
  tag: string;
  label: string;
  /** 生成する color（HEX） */
  color: string;
}

/** 1 言語ぶんのラベル・タグ定義 */
export interface Locale {
  /** 言語コード（'ja' / 'en' など） */
  code: string;
  /** ツールバーのグループ見出し */
  groups: { decoration: string; tools: string };
  bold: { tag: string; label: string };
  sizes: SizeDef[];
  colors: ColorDef[];
  /** 箇条書き（ul） */
  list: { tag: string; label: string };
  /** 番号リスト（ol） */
  orderedList: { tag: string; label: string };
  /** リスト項目（li）。ボタンは持たず、リスト挿入時に一緒に入る */
  item: { tag: string };
  quote: { tag: string; label: string };
  hr: { tag: string; label: string };
  image: { tag: string; label: string };
  link: { tag: string; urlAttr: string; label: string; prompt: string };
  /** 大きさボタンの title を作る（例: 「大きさ: 特大」/「Size: Extra large」） */
  sizeTitle: (label: string) => string;
  /** 色ボタンの title を作る */
  colorTitle: (label: string) => string;
}

/** 日本語 */
export const ja: Locale = {
  code: 'ja',
  groups: { decoration: 'テキスト装飾', tools: 'その他' },
  bold: { tag: '太字', label: '太字' },
  sizes: [
    { key: 'xlarge', tag: '特大', label: '特大', size: '2em' },
    { key: 'large', tag: '大', label: '大', size: '1.5em' },
    { key: 'small', tag: '小', label: '小', size: '0.8em' },
  ],
  colors: [
    { key: 'red', tag: '赤', label: '赤', color: '#e53935' },
    { key: 'orange', tag: '橙', label: '橙', color: '#fb8c00' },
    { key: 'yellow', tag: '黄', label: '黄', color: '#fdd835' },
    { key: 'yellowGreen', tag: '黄緑', label: '黄緑', color: '#c0ca33' },
    { key: 'green', tag: '緑', label: '緑', color: '#43a047' },
    { key: 'skyBlue', tag: '水色', label: '水色', color: '#29b6f6' },
    { key: 'blue', tag: '青', label: '青', color: '#1e88e5' },
    { key: 'purple', tag: '紫', label: '紫', color: '#8e24aa' },
    { key: 'pink', tag: '桃', label: '桃', color: '#ec407a' },
    { key: 'brown', tag: '茶', label: '茶', color: '#6d4c41' },
    { key: 'gray', tag: '灰', label: '灰', color: '#9e9e9e' },
    { key: 'black', tag: '黒', label: '黒', color: '#000000' },
  ],
  list: { tag: 'リスト', label: '箇条書き' },
  orderedList: { tag: '数字リスト', label: '番号リスト' },
  item: { tag: '項目' },
  quote: { tag: '引用', label: '引用' },
  hr: { tag: '区切り線', label: '区切り線' },
  image: { tag: '画像', label: '画像' },
  link: {
    tag: 'リンク',
    urlAttr: 'URL',
    label: 'リンク',
    prompt: 'リンク先の URL を入力してください',
  },
  sizeTitle: (label) => `大きさ: ${label}`,
  colorTitle: (label) => `色: ${label}`,
};

/** 英語 */
export const en: Locale = {
  code: 'en',
  groups: { decoration: 'Text', tools: 'Tools' },
  bold: { tag: 'bold', label: 'Bold' },
  sizes: [
    { key: 'xlarge', tag: 'xlarge', label: 'Extra large', size: '2em' },
    { key: 'large', tag: 'large', label: 'Large', size: '1.5em' },
    { key: 'small', tag: 'small', label: 'Small', size: '0.8em' },
  ],
  colors: [
    { key: 'red', tag: 'red', label: 'Red', color: '#e53935' },
    { key: 'orange', tag: 'orange', label: 'Orange', color: '#fb8c00' },
    { key: 'yellow', tag: 'yellow', label: 'Yellow', color: '#fdd835' },
    { key: 'yellowGreen', tag: 'yellowgreen', label: 'Yellow-green', color: '#c0ca33' },
    { key: 'green', tag: 'green', label: 'Green', color: '#43a047' },
    { key: 'skyBlue', tag: 'skyblue', label: 'Sky blue', color: '#29b6f6' },
    { key: 'blue', tag: 'blue', label: 'Blue', color: '#1e88e5' },
    { key: 'purple', tag: 'purple', label: 'Purple', color: '#8e24aa' },
    { key: 'pink', tag: 'pink', label: 'Pink', color: '#ec407a' },
    { key: 'brown', tag: 'brown', label: 'Brown', color: '#6d4c41' },
    { key: 'gray', tag: 'gray', label: 'Gray', color: '#9e9e9e' },
    { key: 'black', tag: 'black', label: 'Black', color: '#000000' },
  ],
  list: { tag: 'list', label: 'Bullet list' },
  orderedList: { tag: 'orderedlist', label: 'Numbered list' },
  item: { tag: 'item' },
  quote: { tag: 'quote', label: 'Quote' },
  hr: { tag: 'divider', label: 'Divider' },
  image: { tag: 'image', label: 'Image' },
  link: {
    tag: 'link',
    urlAttr: 'URL',
    label: 'Link',
    prompt: 'Enter the link URL',
  },
  sizeTitle: (label) => `Size: ${label}`,
  colorTitle: (label) => `Color: ${label}`,
};

/** 組み込みの言語コード */
export type LocaleCode = 'ja' | 'en';

/** 組み込み言語の一覧 */
export const locales: Record<LocaleCode, Locale> = { ja, en };

/** `lang` に渡せる値: 組み込みコード or 独自の Locale オブジェクト */
export type LocaleInput = LocaleCode | Locale;

/** `lang` 入力を Locale オブジェクトに解決する（既定は日本語） */
export function resolveLocale(input: LocaleInput = 'ja'): Locale {
  if (typeof input === 'string') return locales[input] ?? ja;
  return input;
}

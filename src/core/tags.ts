/**
 * Easy フレーバーの記法定義（初期構想 / ADR-0001）。
 * すべて「開始タグ / 終了タグで囲む」統一ルール。ここが唯一の記法の真実。
 */

/** 囲みタグ: <名前>...</名前> を、対応する HTML の開始/終了タグに変換する */
export interface PairTag {
  /** 生成する HTML 要素名 */
  tag: string;
  /** 付与する inline style（任意） */
  style?: string;
}

/** 12色（12色色鉛筆にちなむ）。色ごとにタグを分ける（例 <赤>...</赤>） */
export const COLORS: Record<string, string> = {
  赤: '#e53935',
  橙: '#fb8c00',
  黄: '#fdd835',
  黄緑: '#c0ca33',
  緑: '#43a047',
  水色: '#29b6f6',
  青: '#1e88e5',
  紫: '#8e24aa',
  桃: '#ec407a',
  茶: '#6d4c41',
  灰: '#9e9e9e',
  黒: '#000000',
};

/** 大きさ（特大 / 大 / 小）。普通は既定サイズと同じなので用意しない。大きさごとにタグを分ける */
export const SIZES: Record<string, string> = {
  特大: '2em',
  大: '1.5em',
  小: '0.8em',
};

/** 囲みタグの一覧（Easy フレーバーの機能セット） */
export const PAIR_TAGS: Record<string, PairTag> = {
  太字: { tag: 'strong' },
  引用: { tag: 'blockquote' },
  リスト: { tag: 'ul' },
  数字リスト: { tag: 'ol' },
  項目: { tag: 'li' },
  リンク: { tag: 'a' }, // URL は開始タグの属性で指定: <リンク URL="...">
  ...Object.fromEntries(
    Object.entries(SIZES).map(([name, size]) => [
      name,
      { tag: 'span', style: `font-size:${size}` } as PairTag,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(COLORS).map(([name, color]) => [
      name,
      { tag: 'span', style: `color:${color}` } as PairTag,
    ]),
  ),
};

/** 単独タグ（囲まない）。<区切り線> のように単体で置く */
export const VOID_TAGS: Record<string, string> = {
  区切り線: '<hr>',
  // 画像: <画像 src="..." alt="..."> （属性つき単独タグ。変換は toHtml 側で処理）
};

/** ブロック要素（前後の余計な改行 <br> を抑制する対象） */
export const BLOCK_TAGS = new Set(['blockquote', 'ul', 'ol', 'li', 'hr']);

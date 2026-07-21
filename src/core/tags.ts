/**
 * Easy フレーバーの記法マップ生成（多言語対応 / ADR）。
 * タグ名は言語（Locale）依存。HTML 要素名は言語非依存。
 */
import type { Locale } from './locales.js';

/** 囲みタグ: <名前>...</名前> を、対応する HTML の開始/終了タグに変換する */
export interface PairTag {
  /** 生成する HTML 要素名 */
  tag: string;
  /** 付与する inline style（任意） */
  style?: string;
}

/** ある言語での Easy 記法の解析用マップ一式 */
export interface EasyTagSet {
  /** 囲みタグ名 -> HTML 要素/スタイル */
  pairTags: Record<string, PairTag>;
  /** 単独タグ名 -> 出力 HTML（例 区切り線 -> <hr>） */
  voidTags: Record<string, string>;
  /** 画像タグ名（src/alt 付き単独タグとして特別扱い） */
  imageName: string;
  /** リンクタグ名（URL 属性から href を作る） */
  linkName: string;
  /** リンクの URL を指定する属性名 */
  linkUrlAttr: string;
}

/** ブロック要素（前後の余計な改行 <br> を抑制する対象）。HTML 要素名なので言語非依存 */
export const BLOCK_TAGS = new Set(['blockquote', 'ul', 'ol', 'li', 'hr']);

/** Locale から Easy 記法の解析用マップ一式を組み立てる */
export function buildEasyTagSet(locale: Locale): EasyTagSet {
  const pairTags: Record<string, PairTag> = {
    [locale.bold.tag]: { tag: 'strong' },
    [locale.quote.tag]: { tag: 'blockquote' },
    [locale.list.tag]: { tag: 'ul' },
    [locale.orderedList.tag]: { tag: 'ol' },
    [locale.item.tag]: { tag: 'li' },
    [locale.link.tag]: { tag: 'a' }, // URL は開始タグの属性で指定
  };
  for (const s of locale.sizes) {
    pairTags[s.tag] = { tag: 'span', style: `font-size:${s.size}` };
  }
  for (const c of locale.colors) {
    pairTags[c.tag] = { tag: 'span', style: `color:${c.color}` };
  }

  return {
    pairTags,
    voidTags: { [locale.hr.tag]: '<hr>' },
    imageName: locale.image.tag,
    linkName: locale.link.tag,
    linkUrlAttr: locale.link.urlAttr,
  };
}

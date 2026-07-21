import { buildEasyTagSet } from './tags.js';
import { resolveLocale, type LocaleInput } from './locales.js';

/** HTML 特殊文字をエスケープ（テキストノード用） */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 属性値をエスケープ */
function escapeAttr(s: string): string {
  return escapeHtml(s);
}

/** 危険なスキームを弾いた URL を返す（javascript: 等を無効化） */
function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^\s*javascript:/i.test(trimmed)) return '#';
  return trimmed;
}

/** 開始タグ内の属性を { name: value } で取り出す */
function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_][\w-]*)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    attrs[m[1]] = m[2];
  }
  return attrs;
}

interface OpenFrame {
  /** 元の記法のタグ名（閉じタグ照合用） */
  name: string;
  /** 出力する閉じ HTML */
  close: string;
}

/**
 * Easy 記法の source を HTML 文字列に変換する（ADR-0009: 表示用の派生物）。
 * タグ名は言語（lang）依存。既定は日本語。未知のタグはそのままエスケープして表示する。
 */
export function toHTML(source: string, lang: LocaleInput = 'ja'): string {
  const { pairTags, voidTags, imageName, linkName, linkUrlAttr } = buildEasyTagSet(
    resolveLocale(lang),
  );
  const tokenRe = /<\/?[^<>]+>/g;
  let out = '';
  let last = 0;
  const stack: OpenFrame[] = [];
  let m: RegExpExecArray | null;

  const pushText = (text: string) => {
    out += escapeHtml(text).replace(/\n/g, '<br>');
  };

  while ((m = tokenRe.exec(source)) !== null) {
    // タグ手前のテキスト
    pushText(source.slice(last, m.index));
    last = tokenRe.lastIndex;

    const token = m[0];
    const isClose = token.startsWith('</');
    const inner = token.slice(isClose ? 2 : 1, -1).trim();
    const name = inner.split(/\s+/)[0];

    if (isClose) {
      // 直近の対応する開始フレームを閉じる
      const top = stack[stack.length - 1];
      if (top && top.name === name) {
        stack.pop();
        out += top.close;
      } else {
        pushText(token); // 対応しない閉じタグは素通し
      }
      continue;
    }

    // 単独タグ
    if (name === imageName) {
      const attrs = parseAttrs(inner);
      const src = safeUrl(attrs.src ?? '');
      const alt = attrs.alt ?? '';
      out += `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}">`;
      continue;
    }
    if (name in voidTags) {
      out += voidTags[name];
      continue;
    }

    // 囲みタグ
    const def = pairTags[name];
    if (def) {
      let openHtml = `<${def.tag}`;
      if (def.style) openHtml += ` style="${escapeAttr(def.style)}"`;
      if (name === linkName) {
        const href = safeUrl(parseAttrs(inner)[linkUrlAttr] ?? '#');
        openHtml += ` href="${escapeAttr(href)}"`;
      }
      openHtml += '>';
      out += openHtml;
      stack.push({ name, close: `</${def.tag}>` });
      continue;
    }

    // 未知のタグはそのまま表示
    pushText(token);
  }

  // 残りのテキスト
  pushText(source.slice(last));

  // 閉じ忘れを補完
  while (stack.length) out += stack.pop()!.close;

  // ブロック要素の周りの余計な <br> を除去
  const block = '(?:<\\/?(?:blockquote|ul|ol|li)>|<hr>)';
  out = out.replace(new RegExp(`<br>\\s*(${block})`, 'g'), '$1');
  out = out.replace(new RegExp(`(${block})\\s*<br>`, 'g'), '$1');

  return out;
}

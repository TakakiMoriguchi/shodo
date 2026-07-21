import { toHTML as easyToHTML } from './toHtml.js';
import { markdownToHTML } from './markdownToHtml.js';
import { resolveLocale, type Locale, type LocaleInput } from './locales.js';
import type { ButtonDef, ButtonGroup, Flavor } from './types.js';

export type FlavorName = 'easy' | 'markdown';

const TEXT_MARKER = '🔤'; // テキスト装飾グループ
const TOOL_MARKER = '🧰'; // その他（ツール）グループ

/** Easy フレーバー（独自の統一タグ / ADR-0006, 0018）。タグ名・ラベルは locale 依存 */
function buildEasyFlavor(locale: Locale): Flavor {
  const decoration: ButtonGroup = {
    marker: TEXT_MARKER,
    markerTitle: locale.groups.decoration,
    buttons: [
      ...locale.sizes.map((s): ButtonDef => ({
        label: s.label,
        title: locale.sizeTitle(s.label),
        run: (cmd) => cmd.wrap(`<${s.tag}>`, `</${s.tag}>`),
      })),
      {
        label: locale.bold.label,
        title: locale.bold.label,
        run: (cmd) => cmd.wrap(`<${locale.bold.tag}>`, `</${locale.bold.tag}>`),
      },
      ...locale.colors.map((c): ButtonDef => ({
        label: c.label,
        title: locale.colorTitle(c.label),
        color: c.color,
        run: (cmd) => cmd.wrap(`<${c.tag}>`, `</${c.tag}>`),
      })),
    ],
  };

  const tools: ButtonGroup = {
    marker: TOOL_MARKER,
    markerTitle: locale.groups.tools,
    buttons: [
      {
        label: locale.list.label,
        title: locale.list.label,
        run: (cmd) =>
          cmd.wrap(
            `<${locale.list.tag}>\n<${locale.item.tag}>`,
            `</${locale.item.tag}>\n</${locale.list.tag}>`,
          ),
      },
      {
        label: locale.orderedList.label,
        title: locale.orderedList.label,
        run: (cmd) =>
          cmd.wrap(
            `<${locale.orderedList.tag}>\n<${locale.item.tag}>`,
            `</${locale.item.tag}>\n</${locale.orderedList.tag}>`,
          ),
      },
      {
        label: locale.quote.label,
        title: locale.quote.label,
        run: (cmd) => cmd.wrap(`<${locale.quote.tag}>`, `</${locale.quote.tag}>`),
      },
      {
        label: locale.hr.label,
        title: locale.hr.label,
        run: (cmd) => cmd.insert(`<${locale.hr.tag}>`),
      },
      { label: locale.image.label, title: locale.image.label, run: (cmd) => cmd.pickImage() },
      {
        label: locale.link.label,
        title: locale.link.label,
        run: (cmd) => {
          const url = window.prompt(locale.link.prompt, 'https://');
          if (url) {
            cmd.wrap(`<${locale.link.tag} ${locale.link.urlAttr}="${url}">`, `</${locale.link.tag}>`);
          }
        },
      },
    ],
  };

  return {
    toHTML: (source) => easyToHTML(source, locale),
    groups: [decoration, tools],
    imageSnippet: (url, alt = '') => `<${locale.image.tag} src="${url}" alt="${alt}">`,
  };
}

/** Markdown フレーバー（プロ向け / ADR-0007）。記法は言語非依存、ツールバーも持たない */
function buildMarkdownFlavor(_locale: Locale): Flavor {
  return {
    toHTML: markdownToHTML,
    groups: [], // ツールバーなし（textarea のみ）
    imageSnippet: (url, alt = '') => `![${alt}](${url})`,
  };
}

const REGISTRY: Record<FlavorName, (locale: Locale) => Flavor> = {
  easy: buildEasyFlavor,
  markdown: buildMarkdownFlavor,
};

/** フレーバーを取得する。lang でタグ名・UI ラベルの言語を指定（既定は日本語） */
export function getFlavor(name: FlavorName, lang: LocaleInput = 'ja'): Flavor {
  return REGISTRY[name](resolveLocale(lang));
}

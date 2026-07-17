import { COLORS, SIZES } from './tags.js';
import { toHTML as easyToHTML } from './toHtml.js';
import { markdownToHTML } from './markdownToHtml.js';
import type { ButtonDef, ButtonGroup, Flavor } from './types.js';

export type FlavorName = 'easy' | 'markdown';

const TEXT_MARKER = '🔤'; // テキスト装飾グループ
const TOOL_MARKER = '🧰'; // その他（ツール）グループ

/** Easy フレーバー（独自の統一タグ / ADR-0006, 0018） */
function buildEasyFlavor(): Flavor {
  const decoration: ButtonGroup = {
    marker: TEXT_MARKER,
    markerTitle: 'テキスト装飾',
    buttons: [
      ...Object.keys(SIZES).map((name): ButtonDef => ({
        label: name,
        title: `大きさ: ${name}`,
        run: (cmd) => cmd.wrap(`<${name}>`, `</${name}>`),
      })),
      { label: '太字', title: '太字', run: (cmd) => cmd.wrap('<太字>', '</太字>') },
      ...Object.entries(COLORS).map(([name, color]): ButtonDef => ({
        label: name,
        title: `色: ${name}`,
        color,
        run: (cmd) => cmd.wrap(`<${name}>`, `</${name}>`),
      })),
    ],
  };

  const tools: ButtonGroup = {
    marker: TOOL_MARKER,
    markerTitle: 'その他',
    buttons: [
      {
        label: '箇条書き',
        title: '箇条書き（通常のリスト）',
        run: (cmd) => cmd.wrap('<リスト>\n<項目>', '</項目>\n</リスト>'),
      },
      {
        label: '番号リスト',
        title: '番号リスト',
        run: (cmd) => cmd.wrap('<数字リスト>\n<項目>', '</項目>\n</数字リスト>'),
      },
      { label: '引用', title: '引用', run: (cmd) => cmd.wrap('<引用>', '</引用>') },
      { label: '区切り線', title: '区切り線', run: (cmd) => cmd.insert('<区切り線>') },
      { label: '画像', title: '画像（ファイル選択）', run: (cmd) => cmd.pickImage() },
      {
        label: 'リンク',
        title: 'リンク',
        run: (cmd) => {
          const url = window.prompt('リンク先の URL を入力してください', 'https://');
          if (url) cmd.wrap(`<リンク URL="${url}">`, '</リンク>');
        },
      },
    ],
  };

  return {
    toHTML: easyToHTML,
    groups: [decoration, tools],
    imageSnippet: (url, alt = '') => `<画像 src="${url}" alt="${alt}">`,
  };
}

/** Markdown フレーバー（プロ向け / ADR-0007）。プロは直接書くのでツールバーは持たない */
function buildMarkdownFlavor(): Flavor {
  return {
    toHTML: markdownToHTML,
    groups: [], // ツールバーなし（textarea のみ）
    imageSnippet: (url, alt = '') => `![${alt}](${url})`,
  };
}

const REGISTRY: Record<FlavorName, () => Flavor> = {
  easy: buildEasyFlavor,
  markdown: buildMarkdownFlavor,
};

export function getFlavor(name: FlavorName): Flavor {
  return REGISTRY[name]();
}

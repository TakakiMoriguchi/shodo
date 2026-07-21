import { describe, it, expect } from 'vitest';
import { toHTML } from './toHtml.js';
import { getFlavor } from './flavors.js';
import { en, resolveLocale, type Locale } from './locales.js';

describe('多言語（lang）', () => {
  it('英語タグを HTML に変換する（bold）', () => {
    expect(toHTML('<bold>a</bold>', 'en')).toBe('<strong>a</strong>');
  });

  it('英語の大きさ・色タグを変換する', () => {
    expect(toHTML('<xlarge>a</xlarge>', 'en')).toBe('<span style="font-size:2em">a</span>');
    expect(toHTML('<red>a</red>', 'en')).toBe('<span style="color:#e53935">a</span>');
  });

  it('英語のリンク（URL 属性 → href）を変換する', () => {
    expect(toHTML('<link URL="https://example.com">x</link>', 'en')).toBe(
      '<a href="https://example.com">x</a>',
    );
  });

  it('英語の区切り線・画像を変換する', () => {
    expect(toHTML('<divider>', 'en')).toBe('<hr>');
    expect(toHTML('<image src="/a.png" alt="a">', 'en')).toBe('<img src="/a.png" alt="a">');
  });

  it('日本語タグは英語モードでは未知タグ扱い（エスケープ表示）', () => {
    expect(toHTML('<太字>a</太字>', 'en')).toBe('&lt;太字&gt;a&lt;/太字&gt;');
  });

  it('既定（lang 未指定）は日本語として解釈する', () => {
    expect(toHTML('<太字>a</太字>')).toBe('<strong>a</strong>');
  });

  it('英語フレーバーは英語ラベルのツールバーを持つ', () => {
    const flavor = getFlavor('easy', 'en');
    const labels = flavor.groups.flatMap((g) => g.buttons.map((b) => b.label));
    expect(labels).toContain('Bold');
    expect(labels).toContain('Red');
    expect(labels).toContain('Link');
    expect(labels).not.toContain('太字');
  });

  it('英語フレーバーの画像スニペットは英語タグを使う', () => {
    expect(getFlavor('easy', 'en').imageSnippet('/a.png', 'a')).toBe(
      '<image src="/a.png" alt="a">',
    );
  });

  it('独自 Locale オブジェクトを渡せる（未知言語はホスト側で用意）', () => {
    const fr: Locale = { ...en, code: 'fr', bold: { tag: 'gras', label: 'Gras' } };
    expect(toHTML('<gras>a</gras>', fr)).toBe('<strong>a</strong>');
    const labels = getFlavor('easy', fr).groups.flatMap((g) => g.buttons.map((b) => b.label));
    expect(labels).toContain('Gras');
  });

  it('resolveLocale は文字列/オブジェクト/未指定を解決する', () => {
    expect(resolveLocale('en').code).toBe('en');
    expect(resolveLocale().code).toBe('ja');
    expect(resolveLocale(en).code).toBe('en');
  });
});

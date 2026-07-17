import { describe, it, expect } from 'vitest';
import { toHTML } from './toHtml.js';

describe('toHTML (Easy フレーバー)', () => {
  it('太字を strong に変換する', () => {
    expect(toHTML('<太字>あ</太字>')).toBe('<strong>あ</strong>');
  });

  it('大きさをタグごとに変換する', () => {
    expect(toHTML('<特大>大</特大>')).toBe('<span style="font-size:2em">大</span>');
  });

  it('色をタグごとに変換する', () => {
    expect(toHTML('<赤>あ</赤>')).toBe('<span style="color:#e53935">あ</span>');
  });

  it('入れ子を正しく変換する', () => {
    expect(toHTML('<太字><赤>あ</赤></太字>')).toBe(
      '<strong><span style="color:#e53935">あ</span></strong>',
    );
  });

  it('リスト（容器 + 項目）を ul/li に変換する', () => {
    const src = '<リスト>\n<項目>りんご</項目>\n<項目>みかん</項目>\n</リスト>';
    expect(toHTML(src)).toBe('<ul><li>りんご</li><li>みかん</li></ul>');
  });

  it('数字リストを ol に変換する', () => {
    const src = '<数字リスト>\n<項目>1つ目</項目>\n</数字リスト>';
    expect(toHTML(src)).toBe('<ol><li>1つ目</li></ol>');
  });

  it('区切り線を hr に変換する', () => {
    expect(toHTML('前<区切り線>後')).toBe('前<hr>後');
  });

  it('リンクを a[href] に変換する', () => {
    expect(toHTML('<リンク URL="https://example.com">ここ</リンク>')).toBe(
      '<a href="https://example.com">ここ</a>',
    );
  });

  it('画像を img に変換する', () => {
    expect(toHTML('<画像 src="https://x/y.png" alt="猫">')).toBe(
      '<img src="https://x/y.png" alt="猫">',
    );
  });

  it('改行を br に変換する', () => {
    expect(toHTML('あ\nい')).toBe('あ<br>い');
  });

  it('未知のタグはエスケープしてそのまま表示する', () => {
    expect(toHTML('<未定義>x</未定義>')).toBe('&lt;未定義&gt;x&lt;/未定義&gt;');
  });

  it('生 HTML をエスケープする（XSS 防止）', () => {
    expect(toHTML('<script>alert(1)</script>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;',
    );
  });

  it('javascript: スキームのリンクを無効化する', () => {
    expect(toHTML('<リンク URL="javascript:alert(1)">x</リンク>')).toBe(
      '<a href="#">x</a>',
    );
  });

  it('閉じ忘れを補完する', () => {
    expect(toHTML('<太字>あ')).toBe('<strong>あ</strong>');
  });
});

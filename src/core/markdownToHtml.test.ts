import { describe, it, expect } from 'vitest';
import { markdownToHTML } from './markdownToHtml.js';

describe('markdownToHTML (Markdown フレーバー)', () => {
  it('見出しを h1/h2/h3 に変換する', () => {
    expect(markdownToHTML('# 大')).toBe('<h1>大</h1>');
    expect(markdownToHTML('## 中')).toBe('<h2>中</h2>');
    expect(markdownToHTML('### 小')).toBe('<h3>小</h3>');
  });

  it('太字と斜体を変換する', () => {
    expect(markdownToHTML('**太**')).toBe('<p><strong>太</strong></p>');
    expect(markdownToHTML('*斜*')).toBe('<p><em>斜</em></p>');
  });

  it('箇条書きを ul に変換する', () => {
    expect(markdownToHTML('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>');
  });

  it('番号リストを ol に変換する', () => {
    expect(markdownToHTML('1. a\n2. b')).toBe('<ol><li>a</li><li>b</li></ol>');
  });

  it('引用を blockquote に変換する', () => {
    expect(markdownToHTML('> ひとこと')).toBe('<blockquote>ひとこと</blockquote>');
  });

  it('区切り線を hr に変換する', () => {
    expect(markdownToHTML('---')).toBe('<hr>');
  });

  it('リンクと画像を変換する', () => {
    expect(markdownToHTML('[x](https://e.com)')).toBe('<p><a href="https://e.com">x</a></p>');
    expect(markdownToHTML('![猫](https://e.com/c.png)')).toBe(
      '<p><img src="https://e.com/c.png" alt="猫"></p>',
    );
  });

  it('生 HTML をエスケープする（XSS 防止）', () => {
    expect(markdownToHTML('<script>alert(1)</script>')).toBe(
      '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>',
    );
  });

  it('javascript: スキームのリンクを無効化する', () => {
    expect(markdownToHTML('[x](javascript:alert)')).toBe('<p><a href="#">x</a></p>');
  });

  it('段落を p に変換する', () => {
    expect(markdownToHTML('ふつうの文')).toBe('<p>ふつうの文</p>');
  });
});

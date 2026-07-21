import { getFlavor, type FlavorName } from './flavors.js';
import type { LocaleInput } from './locales.js';
import type { EditorCommands } from './types.js';

export interface EditorOptions {
  /** 記法フレーバー（ADR-0007: 実装時に1つ選ぶ）。既定は 'easy' */
  flavor?: FlavorName;
  /** 言語（タグ名・UI ラベル）。'ja' | 'en' | 独自 Locale。既定は 'ja' */
  lang?: LocaleInput;
  /** 初期テキスト（source） */
  initialValue?: string;
  /** 画像アップロードのフック（ADR-0012: ホスト委譲）。URL を返す */
  onImageUpload?: (file: File) => Promise<string>;
  /** テキスト変更時のコールバック（source を受け取る） */
  onChange?: (source: string) => void;
}

export interface EditorHandle {
  /** 現在の source を取得 */
  getSource(): string;
  /** source を設定 */
  setSource(v: string): void;
  /** 現在の source を HTML に変換 */
  toHTML(): string;
  /** 破棄 */
  destroy(): void;
}

/** textarea への挿入操作（ADR-0005: 標準の selection を使う） */
class TextAreaController {
  constructor(private el: HTMLTextAreaElement) {}

  wrap(open: string, close: string): void {
    const { selectionStart: s, selectionEnd: e, value } = this.el;
    const selected = value.slice(s, e);
    this.el.value = value.slice(0, s) + open + selected + close + value.slice(e);
    const caret = s + open.length + selected.length;
    this.el.setSelectionRange(caret, caret);
    this.emit();
  }

  insert(text: string): void {
    const { selectionStart: s, selectionEnd: e, value } = this.el;
    this.el.value = value.slice(0, s) + text + value.slice(e);
    const caret = s + text.length;
    this.el.setSelectionRange(caret, caret);
    this.emit();
  }

  private emit(): void {
    this.el.focus();
    this.el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/**
 * エディタ（textarea + テキストラベルのツールバー）をマウントする。
 * ライブラリはプレビュー画面を持たない（ADR-0008）。toHTML() は提供する。
 */
export function mountEditor(
  container: HTMLElement,
  options: EditorOptions = {},
): EditorHandle {
  const flavor = getFlavor(options.flavor ?? 'easy', options.lang ?? 'ja');

  const root = document.createElement('div');
  root.className = 'shodo';

  const textarea = document.createElement('textarea');
  textarea.className = 'shodo-textarea';
  textarea.value = options.initialValue ?? '';

  const controller = new TextAreaController(textarea);

  // 画像用の隠しファイル入力（ADR-0012: ファイル選択のみ）
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    // アップロード中はローカルプレビュー（blob:）を先に挿入
    const localUrl = URL.createObjectURL(file);
    const placeholder = flavor.imageSnippet(localUrl);
    controller.insert(placeholder);
    if (options.onImageUpload) {
      try {
        const url = await options.onImageUpload(file);
        textarea.value = textarea.value.replace(placeholder, flavor.imageSnippet(url));
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      } catch {
        // 失敗時は blob のまま残す（ホスト側で扱う）
      }
    }
  });

  const commands: EditorCommands = {
    wrap: (open, close) => controller.wrap(open, close),
    insert: (text) => controller.insert(text),
    pickImage: () => fileInput.click(),
  };

  // ツールバーを段（グループ）ごとに描画。左端にグループのマーカーを付ける
  for (const group of flavor.groups) {
    const row = document.createElement('div');
    row.className = 'shodo-toolbar';

    const marker = document.createElement('span');
    marker.className = 'shodo-group-marker';
    marker.textContent = group.marker;
    marker.title = group.markerTitle;
    marker.setAttribute('aria-hidden', 'true');
    row.appendChild(marker);

    for (const def of group.buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shodo-btn';
      btn.textContent = def.label;
      btn.title = def.title;
      if (def.color) btn.style.color = def.color;
      btn.addEventListener('click', () => def.run(commands));
      row.appendChild(btn);
    }
    root.appendChild(row);
  }

  textarea.addEventListener('input', () => {
    options.onChange?.(textarea.value);
  });

  root.appendChild(textarea);
  root.appendChild(fileInput);
  container.appendChild(root);

  return {
    getSource: () => textarea.value,
    setSource: (v: string) => {
      textarea.value = v;
      options.onChange?.(v);
    },
    toHTML: () => flavor.toHTML(textarea.value),
    destroy: () => root.remove(),
  };
}

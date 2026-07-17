/** エディタ操作コマンド（ボタンから呼ぶ。textarea 標準の selection を使う / ADR-0005） */
export interface EditorCommands {
  /** 選択範囲を open/close で囲む（未選択ならカーソル位置に挿入して内側へ） */
  wrap(open: string, close: string): void;
  /** カーソル位置にテキストを差し込む */
  insert(text: string): void;
  /** 画像のファイル選択を開く（ADR-0012: ファイル選択のみ） */
  pickImage(): void;
}

/** ツールバーのボタン定義 */
export interface ButtonDef {
  label: string;
  title: string;
  run: (cmd: EditorCommands) => void;
  /** ボタン文字色（色ボタン用） */
  color?: string;
}

/** ツールバーの段（グループ）。左端にグループを表すマーカーを付ける */
export interface ButtonGroup {
  /** 左端のマーカー（テキスト装飾/ツールを表す） */
  marker: string;
  markerTitle: string;
  buttons: ButtonDef[];
}

/** 記法フレーバー（ADR-0007: 実装時に1つ選ぶ。記法間変換はしない） */
export interface Flavor {
  /** source を HTML に変換（ADR-0009: 表示用の派生物） */
  toHTML(source: string): string;
  /** ツールバーの段構成 */
  groups: ButtonGroup[];
  /** 画像を挿入する際の source スニペットを作る */
  imageSnippet(url: string, alt?: string): string;
}

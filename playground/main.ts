import { mountEditor } from '../src/core/index.js';

const easySample = [
  '<特大>モミジちゃんのプロフィール</特大>',
  '',
  '<画像 src="/momiji.png" alt="モミジちゃん">',
  '',
  'うちの <太字>かわいい</太字> <赤>麦わら猫</赤>（<橙>サビ猫</橙>）、モミジちゃんです。',
  '<太字>2023年12月</太字>生まれの女の子。<茶>岡山の山中</茶>で発見されました。',
  '',
  '<大>性格</大>',
  '穏やかで <桃>甘えん坊</桃>。表情豊かで、まるで人間のよう。',
  '投げた <赤><太字>毛糸ボール</太字></赤> を取ってくる遊びが大得意です。',
  '',
  '<引用>好きな場所は爪とぎの上。じっと見つめてくるのが得意。</引用>',
  '',
  '<大>好きなご飯</大>',
  '<リスト>',
  '<項目>ロイヤルカナン デンタルケア</項目>',
  '<項目>大粒を噛み締めて食べるのが大好き</項目>',
  '</リスト>',
  '',
  '<区切り線>',
  '',
  '<リンク URL="https://example.com">モミジちゃんのアルバム</リンク>',
].join('\n');

const markdownSample = [
  '# モミジちゃんのプロフィール',
  '',
  '![モミジちゃん](/momiji.png)',
  '',
  'うちの **かわいい** *麦わら猫*（サビ猫）、モミジちゃんです。',
  '**2023年12月**生まれの女の子。岡山の山中で発見されました。',
  '',
  '## 性格',
  '',
  '穏やかで甘えん坊。表情豊かで、まるで人間のよう。',
  '投げた **毛糸ボール** を取ってくる遊びが大得意です。',
  '',
  '> 好きな場所は爪とぎの上。じっと見つめてくるのが得意。',
  '',
  '## 好きなご飯',
  '',
  '- ロイヤルカナン デンタルケア',
  '- 大粒を噛み締めて食べるのが大好き',
  '',
  '---',
  '',
  '[モミジちゃんのアルバム](https://example.com)',
].join('\n');

function setup(prefix: string, flavor: 'easy' | 'markdown', sample: string) {
  const pcEl = document.getElementById(`${prefix}-editor-pc`)!;
  const spEl = document.getElementById(`${prefix}-editor-sp`)!;
  const previewEl = document.getElementById(`${prefix}-preview`)!;
  const htmlOutEl = document.getElementById(`${prefix}-html`)!;

  const onImageUpload = async (file: File): Promise<string> => {
    // ADR-0012: 画像アップロードはホストに委譲。ここでは擬似的に blob URL を返す
    await new Promise((r) => setTimeout(r, 400));
    return URL.createObjectURL(file);
  };

  let syncing = false;

  // PC 用とスマホ用の 2 つのエディタをマウントし、内容を相互に同期する
  const pc = mountEditor(pcEl, {
    flavor,
    initialValue: sample,
    onImageUpload,
    onChange: (v) => onEdit(v, 'pc'),
  });
  const sp = mountEditor(spEl, {
    flavor,
    initialValue: sample,
    onImageUpload,
    onChange: (v) => onEdit(v, 'sp'),
  });

  function onEdit(v: string, from: 'pc' | 'sp'): void {
    if (!syncing) {
      syncing = true;
      if (from === 'pc') sp.setSource(v);
      else pc.setSource(v);
      syncing = false;
    }
    render();
  }

  function render(): void {
    const html = pc.toHTML();
    previewEl.innerHTML = html;
    htmlOutEl.textContent = html;
  }

  render();
}

setup('easy', 'easy', easySample);
setup('md', 'markdown', markdownSample);

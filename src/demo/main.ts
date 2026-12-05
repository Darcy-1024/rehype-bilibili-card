import { toHtml } from 'hast-util-to-html';
import { BilibiliCardComponent, dynamicBilibiliDetailHtml } from '../index.ts';
import '../styles.css';
import './style.css';

const DEMO_COVER_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#db2777"/><stop offset="100%" stop-color="#fb923c"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/><circle cx="490" cy="110" r="95" fill="rgba(255,255,255,0.16)"/><text x="48" y="215" fill="#fff" font-family="system-ui,sans-serif" font-size="38" font-weight="700">Bilibili Card</text><text x="48" y="256" fill="rgba(255,255,255,0.85)" font-family="system-ui,sans-serif" font-size="20">Markdown ::bilibili Directive Demo</text></svg>`,
)}`;

const PRESETS: Record<string, string> = {
  full: `::bilibili{bvid="BV1GJ411x7h7" title="Build a Clean Markdown Video Card Plugin with Remark & Rehype" author="DcElysion" duration="12:34" badge="4K" views="12.8万" danmaku="1,420" desc="A standalone leaf directive and HAST card renderer with responsive layout, dark mode, and detail iframe player upgrade."}`,
  compact: `::bilibili{bvid="BV1xx411c7mD" title="Minimal Text-Only Bilibili Card Without Cover Image" author="Darcy-1024" views="4.2万" desc="When no cover attribute is supplied, the card gracefully collapses into a clean typographic link block."}`,
  url: `::bilibili{url="https://www.bilibili.com/video/av170001/" title="Parse Legacy av IDs Directly from Full Bilibili URLs" author="Bilibili Archive" duration="04:19" badge="Classic"}`,
};

function parseDirectiveProps(source: string): Record<string, string> {
  const match = /::bilibili\{([\s\S]*)\}/.exec(source.trim());
  const body = match ? match[1] : source;
  const props: Record<string, string> = {};
  const attrRe = /([a-zA-Z0-9_-]+)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(body)) !== null) {
    props[m[1]] = m[2];
  }
  return props;
}

const inputEl = document.getElementById('directive-input') as HTMLTextAreaElement;
const previewStage = document.getElementById('preview-stage')!;
const htmlOutput = document.getElementById('html-output')!;
const themeBtn = document.getElementById('theme-btn') as HTMLButtonElement;
const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-preset]'));
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-view]'));

let currentPreset = 'full';
let currentView: 'card' | 'detail' = 'card';

function render() {
  const props = parseDirectiveProps(inputEl.value);
  if (currentPreset === 'full' && !props.cover) {
    props.cover = 'https://cover.example/demo.webp';
  }
  const hast = BilibiliCardComponent(props);
  let cardHtml = toHtml(hast);

  // Swap placeholder HTTPS cover to inline offline SVG in live preview so it always renders crisply.
  const displayHtml = cardHtml.replace('https://cover.example/demo.webp', DEMO_COVER_SVG);
  const detailHtml = dynamicBilibiliDetailHtml(cardHtml);

  if (currentView === 'card') {
    previewStage.innerHTML = displayHtml;
    htmlOutput.textContent = cardHtml;
  } else {
    previewStage.innerHTML = `<div style="padding:1rem;border-radius:12px;border:1px dashed var(--line-divider);font-size:0.86rem;color:var(--content-meta)">Detail view upgrades <code>&lt;a data-bilibili-card&gt;</code> into a responsive 16:9 <code>&lt;iframe src="https://player.bilibili.com/..."&gt;</code> player block (shown in Generated HTML below).</div>`;
    htmlOutput.textContent = detailHtml;
  }
}

presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentPreset = btn.dataset.preset!;
    presetBtns.forEach(b => b.classList.toggle('active', b === btn));
    inputEl.value = PRESETS[currentPreset];
    render();
  });
});

viewBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentView = btn.dataset.view as 'card' | 'detail';
    viewBtns.forEach(b => b.classList.toggle('active', b === btn));
    render();
  });
});

themeBtn.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark');
  themeBtn.textContent = dark ? 'Light Mode' : 'Dark Mode';
});

inputEl.addEventListener('input', render);
inputEl.value = PRESETS.full;
render();

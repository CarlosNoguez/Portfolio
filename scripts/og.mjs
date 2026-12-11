// Renders the Open Graph / Twitter cards (1200×630 PNG) into public/og/.
// Run manually after changing a headline: `npm run og:generate`, then commit
// the PNGs. Uses Playwright's Chromium (system Chrome when present).
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'public', 'og');
mkdirSync(out, { recursive: true });

const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(join(root, 'node_modules', '@fontsource-variable', pkg, 'files', file)).toString('base64')}`;
const FACES = `
  @font-face { font-family: 'Instrument'; src: url(${font('instrument-sans', 'instrument-sans-latin-wght-normal.woff2')}) format('woff2'); font-weight: 400 700; }
  @font-face { font-family: 'Fraunces'; src: url(${font('fraunces', 'fraunces-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: 'Manrope'; src: url(${font('manrope', 'manrope-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { position: relative; -webkit-font-smoothing: antialiased; }
  .foot { position: absolute; left: 80px; bottom: 56px; font: 500 24px/1 'Instrument', sans-serif; letter-spacing: -0.01em; }
`;

const STAGES = {
  en: ['Problem', 'Product', 'Architecture', 'Backend', 'Client', 'Security', 'Release'],
  es: ['Problema', 'Producto', 'Arquitectura', 'Backend', 'Cliente', 'Seguridad', 'Release'],
};

const home = (lang) => {
  const statement = {
    en: 'I take an unclear problem to a working product, end to end.',
    es: 'Llevo un problema poco claro hasta un producto que funciona, de punta a punta.',
  }[lang];
  const stages = STAGES[lang];
  return `<style>${FACES}
    body { background: #f6f7f8; color: #12161b; font-family: 'Instrument', sans-serif; }
    .wrap { position: absolute; inset: 80px 80px auto; }
    .role { font: 500 26px/1.2 'Instrument'; color: #5f6872; }
    h1 { margin-top: 18px; font: 600 104px/0.95 'Instrument'; letter-spacing: -0.045em; }
    p { margin-top: 30px; max-width: 900px; font: 450 38px/1.25 'Instrument'; letter-spacing: -0.015em; }
    .line { position: absolute; left: 80px; right: 80px; bottom: 130px; display: flex; justify-content: space-between; }
    .line::before { content: ''; position: absolute; left: 6px; right: 6px; top: 6px; height: 2px; background: #12161b; }
    .stage { position: relative; display: grid; justify-items: center; gap: 12px; width: 12px; }
    .stage i { width: 14px; height: 14px; border: 2px solid #12161b; border-radius: 50%; background: #f6f7f8; }
    .stage:last-child i { background: #12161b; }
    .stage span { font: 500 19px/1 'Instrument'; color: #5f6872; white-space: nowrap; }
    .foot { color: #5f6872; }
  </style>
  <div class="wrap">
    <div class="role">Software Engineer · Product &amp; Forward Deployed</div>
    <h1>Carlos Noguez</h1>
    <p>${statement}</p>
  </div>
  <div class="line">${stages.map((s) => `<div class="stage"><i></i><span>${s}</span></div>`).join('')}</div>
  <div class="foot">carlosnoguez.github.io/Portfolio</div>`;
};

const eight = (lang) => {
  const [a, b] = { en: ['8 minutes.', 'Someone listens.'], es: ['8 minutos.', 'Alguien escucha.'] }[lang];
  const label = { en: 'Case study', es: 'Case study' }[lang];
  return `<style>${FACES}
    body { background: linear-gradient(180deg, #e9eeec, #f3f5f4 45%, #e4ebe8); color: #1f2d38; }
    .sun { position: absolute; right: 170px; top: 90px; width: 150px; height: 150px; border-radius: 50%; background: #f0d9b5; opacity: .55; filter: blur(2px); }
    svg.hills { position: absolute; left: 0; bottom: 0; width: 1200px; height: 300px; }
    .wrap { position: absolute; left: 80px; top: 72px; }
    .brand { display: flex; align-items: center; gap: 16px; font: 500 40px/1 'Fraunces', serif; letter-spacing: -0.02em; }
    .brand svg { width: 26px; height: 36px; }
    h1 { margin-top: 30px; font: 400 92px/1.0 'Fraunces', serif; letter-spacing: -0.035em; font-variation-settings: 'opsz' 144; }
    h1 span { display: block; }
    .label { margin-top: 24px; font: 500 24px/1 'Instrument'; color: #4c5c68; }
    .foot { color: #f3f5f4; bottom: 28px; }
  </style>
  <div class="sun"></div>
  <svg class="hills" viewBox="0 0 1440 360" preserveAspectRatio="none">
    <path fill="#5B7C99" opacity=".26" d="M0 134C170 76 300 46 470 72S770 164 940 116 1236 14 1440 62V360H0Z" />
    <path fill="#88A99E" opacity=".5" d="M0 192C190 146 336 124 524 158S846 240 1044 190 1300 132 1440 154V360H0Z" />
    <path fill="#88A99E" opacity=".9" d="M0 242C186 212 384 190 604 222S944 286 1164 252 1360 222 1440 228V360H0Z" />
    <path fill="#4F7468" d="M0 294C244 266 462 262 702 284S1122 326 1440 294V360H0Z" />
    <path fill="#1F2D38" opacity=".92" d="M0 320C300 306 622 302 922 314S1302 326 1440 316V360H0Z" />
  </svg>
  <div class="wrap">
    <div class="brand"><svg viewBox="0 0 22 30"><g fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="8.5" r="6.6" /><ellipse cx="11" cy="21.5" rx="8.4" ry="7.4" /></g></svg>Eight</div>
    <h1><span>${a}</span><span>${b}</span></h1>
    <div class="label">${label} · Carlos Noguez</div>
  </div>`;
};

const sebox = (lang) => {
  const headline = {
    en: 'Reversible containment for testing untrusted software on Windows.',
    es: 'Contención reversible para probar software dudoso en Windows.',
  }[lang];
  const icon = `data:image/png;base64,${readFileSync(join(root, 'src', 'assets', 'product', 'sebox-icon.png')).toString('base64')}`;
  return `<style>${FACES}
    body { background: #03080f; color: #e6eef2; font-family: 'Manrope', sans-serif; }
    .glow { position: absolute; left: 50%; top: 115%; width: 1500px; height: 1000px; translate: -50% -50%;
      background: radial-gradient(closest-side, rgb(52 207 190 / .42), rgb(52 207 190 / .12) 50%, transparent 75%); }
    .dots { position: absolute; inset: 0; background-image: radial-gradient(rgb(255 255 255 / .07) 1px, transparent 1.5px); background-size: 28px 28px;
      -webkit-mask-image: linear-gradient(180deg, #000, transparent 85%); }
    .wrap { position: absolute; inset: 76px 80px auto; text-align: center; }
    .brand { display: inline-flex; align-items: center; gap: 16px; font: 800 44px/1 'Manrope'; letter-spacing: -0.03em; color: #f4f8fa; }
    .brand img { width: 52px; height: 52px; }
    h1 { margin: 40px auto 0; max-width: 980px; font: 800 70px/1.05 'Manrope'; letter-spacing: -0.035em; color: #f4f8fa; text-wrap: balance; }
    .label { margin-top: 30px; font: 600 24px/1 'Manrope'; color: #a9b8c2; }
    .label b { color: #34cfbe; font-weight: 700; }
    .foot { left: 0; right: 0; text-align: center; color: #8fa2ae; font-family: 'Manrope'; }
  </style>
  <div class="glow"></div><div class="dots"></div>
  <div class="wrap">
    <div class="brand"><img src="${icon}" alt="" />SeBox</div>
    <h1>${headline}</h1>
    <div class="label"><b>Case study</b> · Carlos Noguez</div>
  </div>`;
};

const cards = [
  ['home-en', home('en')],
  ['home-es', home('es')],
  ['eight-en', eight('en')],
  ['eight-es', eight('es')],
  ['sebox-en', sebox('en')],
  ['sebox-es', sebox('es')],
];

const systemChrome = '/usr/bin/google-chrome';
const browser = await chromium.launch(existsSync(systemChrome) ? { executablePath: systemChrome } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const [name, body] of cards) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body>${body}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, `${name}.png`), type: 'png' });
  console.log(`public/og/${name}.png`);
}
await browser.close();

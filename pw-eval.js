// USB 钥匙门（2026-11-01）：浏览器自动化需插授权 U 盘
require('./_keygate.js').requireKey('pw-eval');
// pw-eval.js: evaluate PW_EXPR on selected page (PW_FRAME=frame-url-substring to target an iframe)
// PW_EXPR="__FRAMES__" lists all frames
const { chromium } = require('playwright-core');
const PORT = process.env.PW_PORT || '9333';
async function pickPage(pages) {
  if (process.env.PW_MATCH) { const m = pages.find(p => p.url().includes(process.env.PW_MATCH)); if (m) return m; }
  const idx = process.env.PW_PAGE_INDEX ? parseInt(process.env.PW_PAGE_INDEX, 10) : pages.length - 1;
  return pages[Math.max(0, Math.min(idx, pages.length - 1))];
}
(async () => {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`, { timeout: 15000, defaultViewport: null });
  const ctx = browser.contexts()[0];
  const pages = ctx.pages().filter(p => !p.isClosed());
  const page = await pickPage(pages);
  if (!page) { console.log('NO PAGE'); process.exit(0); }
  if (process.env.PW_EXPR === '__FRAMES__') {
    page.frames().forEach((f, i) => console.log(i + ': ' + f.url().slice(0, 150) + '  [name=' + f.name() + ']'));
    process.exit(0);
  }
  let frame = page.mainFrame();
  if (process.env.PW_FRAME) {
    const f = page.frames().find(fr => fr.url().includes(process.env.PW_FRAME));
    if (f) frame = f; else { console.log('FRAME-NOT-FOUND. frames:'); page.frames().forEach((fr, i) => console.log(i + ': ' + fr.url().slice(0, 150))); process.exit(1); }
  }
  const expr = process.env.PW_EXPR || 'null';
  const r = await frame.evaluate(expr);
  console.log(String(r === undefined ? 'undefined' : (typeof r === 'object' ? JSON.stringify(r) : r)).slice(0, 7000));
  process.exit(0);
})().catch(e => { console.error('ERR:', e.message); process.exit(1); });

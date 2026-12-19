// USB 钥匙门（2026-11-01）：浏览器自动化需插授权 U 盘
require('./_keygate.js').requireKey('pw-front');
const { chromium } = require('playwright-core');
const PORT = process.env.PW_PORT || '9333';
(async () => {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`, { timeout: 15000, defaultViewport: null });
  const ctx = browser.contexts()[0];
  const pages = ctx.pages().filter(p => !p.isClosed());
  let page;
  if (process.env.PW_MATCH) page = pages.find(p => p.url().includes(process.env.PW_MATCH));
  if (!page) { const idx = process.env.PW_PAGE_INDEX ? parseInt(process.env.PW_PAGE_INDEX, 10) : pages.length - 1; page = pages[Math.max(0, Math.min(idx, pages.length - 1))]; }
  if (!page) { console.log('NO PAGE'); process.exit(0); }
  await page.bringToFront();
  console.log('FRONTED: ' + page.url());
  process.exit(0);
})().catch(e => { console.error('ERR:', e.message); process.exit(1); });

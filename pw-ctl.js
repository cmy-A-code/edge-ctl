// CDP browser control tool (PW_PORT default 9333). PW_MATCH=url-substring selects page; else PW_PAGE_INDEX; else last.
// usage: node pw-ctl.js <pages|status|text|shot|click|fill|wait|eval|nav> [args]
const { chromium } = require('playwright-core');
const PORT = process.env.PW_PORT || '9333';
const cmd = process.argv[2];
// USB 钥匙门（2026-11-01）：动作类命令要钥匙；只读命令（pages/status/text/shot）免检
const READONLY_CMDS = new Set(['pages', 'status', 'text', 'shot']);
if (!READONLY_CMDS.has(cmd)) require('./_keygate.js').requireKey('pw-ctl:' + cmd);
const a1 = process.argv[3];
const a2 = process.argv[4];
const a3 = process.argv[5];
async function pickPage(pages) {
  if (process.env.PW_MATCH) {
    const m = pages.find(p => p.url().includes(process.env.PW_MATCH));
    if (m) return m;
  }
  const idx = process.env.PW_PAGE_INDEX ? parseInt(process.env.PW_PAGE_INDEX, 10) : pages.length - 1;
  return pages[Math.max(0, Math.min(idx, pages.length - 1))];
}
(async () => {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`, { timeout: 15000, defaultViewport: null });
  const ctx = browser.contexts()[0];
  const pages = ctx.pages().filter(p => !p.isClosed());
  if (cmd === 'pages') {
    for (let i = 0; i < pages.length; i++) {
      let t = ''; try { t = await pages[i].title(); } catch (e) {}
      console.log(i + ': ' + pages[i].url() + '  [' + t.slice(0, 60) + ']');
    }
    process.exit(0);
  }
  const page = await pickPage(pages);
  if (!page) { console.log('NO PAGE'); process.exit(0); }
  const purl = page.url();
  if (/app\.asar|chatboxapp/i.test(purl)) { console.log('SAFETY STOP: chatbox app page'); process.exit(2); }
  switch (cmd) {
    case 'status':
      console.log('url: ' + purl);
      console.log('title: ' + await page.title());
      break;
    case 'text': {
      const t = await page.innerText(a1 || 'body', { timeout: 10000 }).catch(e => 'TEXT-ERR: ' + e.message);
      console.log(String(t).slice(0, 5000));
      break;
    }
    case 'shot':
      await page.screenshot({ path: a1 || 'pw-shot.png' });
      console.log('saved: ' + (a1 || 'pw-shot.png'));
      break;
    case 'click':
      await page.click(a1, { timeout: parseInt(a2 || '15000', 10) });
      console.log('clicked: ' + a1);
      break;
    case 'fill':
      await page.fill(a1, a2, { timeout: 10000 });
      console.log('filled: ' + a1);
      break;
    case 'wait':
      await page.waitForSelector(a1, { state: a2 || 'visible', timeout: parseInt(a3 || '30000', 10) });
      console.log('appeared: ' + a1);
      break;
    case 'eval': {
      const r = await page.evaluate(a1);
      console.log(String(typeof r === 'object' ? JSON.stringify(r) : r).slice(0, 5000));
      break;
    }
    case 'evalenv': {
      const expr = process.env.PW_EXPR || 'null';
      const r = await page.evaluate(expr);
      console.log(String(r === undefined ? 'undefined' : (typeof r === 'object' ? JSON.stringify(r) : r)).slice(0, 6000));
      break;
    }
    case 'nav':
      await page.goto(a1, { waitUntil: 'domcontentloaded', timeout: 40000 });
      console.log('navigated: ' + a1);
      break;
    default:
      console.log('unknown cmd');
  }
  process.exit(0);
})().catch(e => { console.error('ERR:', e.message); process.exit(1); });

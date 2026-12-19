// pw-cookie.js: print cookie names for a domain filter (via CDP, includes HttpOnly)
// usage: node pw-cookie.js <domainSubstr>   env: PW_PORT
const { chromium } = require('playwright-core');
const PORT = process.env.PW_PORT || '9333';
(async () => {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`, { timeout: 15000, defaultViewport: null });
  const ctx = browser.contexts()[0];
  const cookies = await ctx.cookies();
  const filter = (process.argv[2] || '').toLowerCase();
  const m = cookies.filter(c => String(c.domain).toLowerCase().includes(filter));
  console.log(m.map(c => c.name + ' @ ' + c.domain).join('\n'));
  process.exit(0);
})().catch(e => { console.error('ERR: ' + e.message); process.exit(1); });

// 激活指定页面（注册页）到前台
// USB 钥匙门（2026-11-01）：浏览器自动化需插授权 U 盘
import keygate from './_keygate.js';
keygate.requireKey('activate-reg');
const r = await fetch('http://127.0.0.1:9444/json/activate/B2234FBAE74635B235608BE1E8F74F13');
console.log('activate:', (await r.text()).slice(0, 60));
// 复查
await new Promise(r => setTimeout(r, 800));
const list = await (await fetch('http://127.0.0.1:9444/json/list')).json();
const pages = list.filter(t => t.type === 'page');
console.log('剩余页面:', pages.length);
for (const t of pages) console.log(' -', (t.title || '').slice(0, 36));

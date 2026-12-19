// 激活天地图页面到前台
// USB 钥匙门（2026-11-01）：浏览器自动化需插授权 U 盘
import keygate from './_keygate.js';
keygate.requireKey('activate-tdt');
const list = await (await fetch('http://127.0.0.1:9444/json/list')).json();
const t = list.find(x => x.type === 'page' && /tianditu/.test(x.url));
if (!t) { console.log('NO TIANDITU PAGE'); process.exit(1); }
console.log('target:', t.url.slice(0, 70));
const r = await fetch('http://127.0.0.1:9444/json/activate/' + t.id);
console.log('activate:', (await r.text()).slice(0, 40));

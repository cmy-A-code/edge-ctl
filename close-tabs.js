// 清理 edge-maps 实例的标签：只保留一个"注册 和风天气"页
// USB 钥匙门（2026-11-01）：浏览器自动化需插授权 U 盘
import keygate from './_keygate.js';
keygate.requireKey('close-tabs');
const list = await (await fetch('http://127.0.0.1:9444/json/list')).json();
const pages = list.filter(t => t.type === 'page');
console.log('当前页面数:', pages.length);
const keeps = pages.filter(t => /id\.qweather\.com\/#\/register/.test(t.url));
if (!keeps.length) { console.log('没有注册页?! 中止'); process.exit(1); }
const keep = keeps[keeps.length - 1];
console.log('保留:', keep.id, keep.url);
let closed = 0;
for (const t of pages) {
  if (t.id === keep.id) continue;
  try {
    const r = await fetch('http://127.0.0.1:9444/json/close/' + t.id);
    const txt = await r.text();
    closed++;
    console.log('关闭:', (t.title || t.url || '').slice(0, 40), '=>', txt.slice(0, 40));
  } catch (e) { console.log('关闭失败:', t.id, e.message); }
}
console.log('共关闭:', closed);
// 复查
await new Promise(r => setTimeout(r, 1200));
const list2 = await (await fetch('http://127.0.0.1:9444/json/list')).json();
console.log('清理后页面数:', list2.filter(t => t.type === 'page').length);
for (const t of list2.filter(t => t.type === 'page')) console.log(' ->', (t.title || '').slice(0, 40), t.url.slice(0, 80));

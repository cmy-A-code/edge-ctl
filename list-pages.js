// 列出 edge-maps 实例所有页面
const l = await (await fetch('http://127.0.0.1:9444/json/list')).json();
for (const t of l.filter(x => x.type === 'page')) console.log('-', (t.title || '').slice(0, 36), '|', t.url.slice(0, 100));

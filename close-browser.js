// 优雅关闭 edge-maps 实例（Browser.close）
// USB 钥匙门（2026-11-01）：浏览器自动化需插授权 U 盘
import keygate from './_keygate.js';
keygate.requireKey('close-browser');
const v = await (await fetch('http://127.0.0.1:9444/json/version')).json();
console.log('target browser:', v.Browser);
const ws = new WebSocket(v.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws open fail')); });
ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
await new Promise(r => setTimeout(r, 1500));
console.log('Browser.close sent');
process.exit(0);

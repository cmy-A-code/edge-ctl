// _keygate.js — 浏览器自动化 USB 钥匙门（Node 侧）
// 2026-11-01 用户要求：DSH 与 Chatbox 双侧都要插盘才能做 GUI / 浏览器自动化；文件读写等操作不受限。
// 快速校验：调 usb-security\check-key.ps1 -Mode Fast；无钥匙 → 打印 NOKEY-5 并 exit 5（fail-closed），写 audit。
// 只读命令不调用本门（见 pw-ctl.js 的 READONLY_CMDS）。
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..'); // local tools root
let CHECK_SCRIPT = process.env.USB_CHECK_SCRIPT || path.join(ROOT, 'usb-security', 'check-key.ps1');
const AUDIT = process.env.USB_AUDIT_LOG || path.join(ROOT, 'audit.log');

function now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function audit(msg) {
  try {
    fs.appendFileSync(AUDIT, `${now()} [usb-key] ${msg}\n`, 'utf8');
  } catch (e) {
    /* 留痕失败不阻断判定 */
  }
}

function requireKey(tag) {
  const p = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', CHECK_SCRIPT, '-Mode', 'Fast'],
    { encoding: 'utf8', timeout: 15000 }
  );
  if (p.status === 0) {
    audit(`BROWSER ALLOWED(tag=${tag || ''})`);
    return true;
  }
  console.error('NOKEY-5: 无有效 USB 安全钥匙 —— 浏览器自动化需插授权 U 盘（fail-closed）');
  console.error('  说明：usb-security\\README.md；自检：check-key.ps1 -Mode Deep');
  audit(
    `BROWSER REFUSED(tag=${tag || ''}) exit=5 status=${p.status} ` +
      String((p.stdout || '') + (p.stderr || '')).trim().replace(/\s+/g, ' ').slice(0, 200)
  );
  process.exit(5);
}

// 仅供测试注入（真实调用一律用固定路径，不接受外部参数）
function _setCheckScript(p) {
  CHECK_SCRIPT = p;
}

module.exports = { requireKey, _setCheckScript };

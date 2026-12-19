# edge-ctl

Small Playwright/CDP helpers to drive a running Chromium/Edge instance (CDP port `PW_PORT`, default 9333):

- `pw-ctl.js` — pages / status / text / shot / click / fill / wait / eval / nav
- `pw-eval.js`, `pw-front.js`, `pw-cookie.js`, `close-tabs.js`, `close-browser.js`
- `list-pages.js`, `activate-reg.js`, `activate-tdt.js`
- `_keygate.js` — optional USB-key gate for write/action commands (reads `USB_CHECK_SCRIPT`)

```powershell
npm i playwright-core
node pw-ctl.js pages
node pw-ctl.js shot out.png
```

Action commands call `_keygate.js`; if you don't use the usb-key-guard companion repo,
point `USB_CHECK_SCRIPT` at your own gate script or adapt `_keygate.js`.

## License

MIT

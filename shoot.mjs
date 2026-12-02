import {spawn} from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';

const W = 1080, H = 1920, TOTAL = 840;
const ROOT = '/root/Projects/tzk-bday28/public';
const FRAMES = '/root/Projects/tzk-bday28/frames';
const from = Number(process.argv[2] ?? 0);
const to = Number(process.argv[3] ?? TOTAL);
fs.mkdirSync(FRAMES, {recursive: true});

const mime = (f) => ({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav'}[path.extname(f)] || 'application/octet-stream');
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/render.html';
  const f = path.join(ROOT, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, {'Content-Type': mime(f), 'Access-Control-Allow-Origin': '*'});
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
console.log('serve', port);

const chrome = spawn('/usr/bin/chromium', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${W},${H}`,
  '--remote-debugging-port=9335', '--user-data-dir=/tmp/shootprof',
  `http://127.0.0.1:${port}/render.html`,
], {stdio: 'ignore'});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (u) => new Promise((res, rej) => http.get(u, (r) => {
  let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d)));
}).on('error', rej));

await sleep(3500);
const list = await get('http://127.0.0.1:9335/json');
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pend = {}; const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; return; }
  if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console.error');
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend[i] = res; ws.send(JSON.stringify({id: i, method, params})); });
await new Promise((r) => ws.onopen = r);
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 1, mobile: false});
await sleep(1200);

const ready = await send('Runtime.evaluate', {expression: 'typeof window.__seek', returnByValue: true});
console.log('__seek:', ready.result?.result?.value, 'errs:', errs.slice(0, 3).join(' | '));

const t0 = Date.now();
for (let f = from; f < to; f++) {
  await send('Runtime.evaluate', {
    expression: `new Promise(r=>{window.__seek(${f});requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))})`,
    awaitPromise: true,
  });
  const shot = await send('Page.captureScreenshot', {
    format: 'jpeg', quality: 94,
    clip: {x: 0, y: 0, width: W, height: H, scale: 1},
  });
  if (!shot.result?.data) { console.log('no data at', f, JSON.stringify(shot).slice(0, 200)); break; }
  fs.writeFileSync(`${FRAMES}/${String(f).padStart(4, '0')}.jpg`, Buffer.from(shot.result.data, 'base64'));
  if (f % 60 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
console.log('done', from, to, ((Date.now() - t0) / 1000).toFixed(1) + 's');
if (errs.length) console.log('errors:', errs.slice(0, 5).join(' | '));
chrome.kill('SIGKILL');
server.close();
process.exit(0);

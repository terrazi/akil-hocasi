// Pyodide + OpenCV'nin tarayıcılarda (Chromium ve iPhone'un motoru WebKit) çalışıp çalışmadığını dener.
import http from 'node:http';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, webkit, devices } from 'playwright';

const require = createRequire(import.meta.url);
const ver = require('pyodide/package.json').version;
console.log('pyodide sürümü', ver);
const html = fs.readFileSync(new URL('./index.html', import.meta.url));
const server = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/?v=${ver}`;
let failed = false;
for (const [name, type, device] of [['chromium (Android)', chromium, devices['Galaxy S9+']], ['webkit (iPhone)', webkit, devices['iPhone 12 Mini'] || devices['iPhone 12']]]) {
  const browser = await type.launch();
  const page = await browser.newPage({ ...device });
  const lines = [];
  page.on('console', (m) => lines.push(m.text()));
  page.on('pageerror', (e) => lines.push('PAGEERROR ' + e));
  try {
    await page.goto(url);
    await page.waitForFunction('window.probeDone === true', null, { timeout: 420000 });
  } catch (e) { lines.push('TIMEOUT ' + e); }
  const hit = lines.filter((l) => l.startsWith('PROBE'));
  console.log(`=== ${name}\n` + (hit.length ? hit.join('\n') : lines.join('\n')));
  if (!hit.some((l) => l.startsWith('PROBE {'))) failed = true;
  await browser.close();
}
server.close();
process.exit(failed ? 1 : 0);

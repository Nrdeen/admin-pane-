import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const STAGING = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function wait(port) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + 45000;
    const tick = () => {
      http
        .get({ host: '127.0.0.1', port, path: '/preview/' }, (r) => {
          r.resume();
          if (r.statusCode === 200) return resolve();
          if (Date.now() > deadline) return reject(new Error('bad status'));
          setTimeout(tick, 300);
        })
        .on('error', () => {
          if (Date.now() > deadline) return reject(new Error('timeout'));
          setTimeout(tick, 300);
        });
    };
    tick();
  });
}

const srv = spawn('npm', ['run', 'dev'], { cwd: STAGING, shell: true, stdio: 'pipe' });
await wait(5199);
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('PAGEERR', e.message));
page.on('console', (m) => console.log('CON', m.type(), m.text()));
await page.goto('http://127.0.0.1:5199/preview/?section=overview&lang=ar', { waitUntil: 'networkidle', timeout: 120000 });
console.log('title', await page.title());
console.log('rootVisible', await page.locator('[data-preview-root]').isVisible().catch(() => false));
console.log('body', (await page.locator('body').innerText()).slice(0, 500));
await browser.close();
srv.kill();
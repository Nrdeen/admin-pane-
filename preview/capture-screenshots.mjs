import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'design-reference/screenshots');
const sections = [
  'overview',
  'listings',
  'catalog',
  'users',
  'verification',
  'moderation',
  'commissions',
  'content',
  'design',
  'inquiries',
  'audit',
  'ai-command',
  'intelligent-reports',
];
const viewports = [
  { w: 1920, h: 1080, tag: '1920' },
  { w: 1280, h: 800, tag: '1280' },
  { w: 768, h: 1024, tag: '768' },
  { w: 390, h: 844, tag: '390' },
];

function waitHttp(port) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + 120000;
    const tick = () => {
      http
        .get({ hostname: '127.0.0.1', port, path: '/preview/' }, (res) => {
          res.resume();
          if (res.statusCode && res.statusCode < 500) return resolve();
          retry();
        })
        .on('error', retry);
      function retry() {
        if (Date.now() > deadline) return reject(new Error('preview timeout'));
        setTimeout(tick, 250);
      }
    };
    tick();
  });
}

fs.mkdirSync(OUT, { recursive: true });
const server = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'dev'], {
  cwd: ROOT,
  stdio: 'ignore',
  shell: true,
});
await waitHttp(5199);
const browser = await chromium.launch();
const ctx = await browser.newContext();
let count = 0;
const fails = [];

for (const locale of ['ar', 'en']) {
  for (const section of sections) {
    for (const vp of viewports) {
      const page = await ctx.newPage({ viewport: { width: vp.w, height: vp.h } });
      const url = `http://127.0.0.1:5199/preview/?section=${section}&lang=${locale}`;
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.locator('[data-preview-root]').waitFor({ state: 'visible', timeout: 45000 });
        await page.waitForTimeout(400);
        const file = path.join(OUT, `${section}_${locale}_${vp.tag}.png`);
        await page.screenshot({ path: file, fullPage: true });
        count += 1;
      } catch (e) {
        fails.push({ section, locale, vp: vp.tag, error: e instanceof Error ? e.message : String(e) });
      }
      await page.close();
    }
  }
}

await ctx.close();
await browser.close();
server.kill();
if (fails.length) console.error('FAILURES', JSON.stringify(fails.slice(0, 5)));
console.log(JSON.stringify({ screenshots: count, outDir: OUT, failures: fails.length }));
process.exit(fails.length ? 1 : 0);
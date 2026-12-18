#!/usr/bin/env node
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
const base = 'http://127.0.0.1:5199/preview/';
const results = [];
for (const section of sections) {
  const url = `${base}?section=${section}&lang=ar`;
  try {
    const res = await fetch(url);
    const text = await res.text();
    const ok = res.status === 200 && text.includes('root') && text.length > 200;
    results.push({ section, status: res.status, ok });
  } catch (e) {
    results.push({ section, ok: false, error: String(e) });
  }
}
const pass = results.every((r) => r.ok);
console.log(JSON.stringify({ pass, count: sections.length, results }, null, 2));
process.exit(pass ? 0 : 1);
import { browser, file } from './browser.mjs';
import { bundle } from './build.mjs';
import validator from 'gltf-validator';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('.preview', { recursive: true });
writeFileSync(
  '.preview/export.html',
  '<!doctype html><meta charset="utf-8"><body><script>' +
    (await bundle('tools/model.js', { __MODEL__: 'true' })) +
    '</script>'
);
const b = await browser();
try {
  const p = await b.newPage({ acceptDownloads: true });
  p.on('console', (msg) => {
    if (msg.type() !== 'warning') console.log(msg.text());
  });
  p.on('pageerror', (e) => console.log(e));
  const wait = p.waitForEvent('download', { timeout: 260000 });
  await p.goto(file('.preview/export.html'), { waitUntil: 'commit', timeout: 120000 });
  const dl = await wait;
  const bytes = readFileSync(await dl.path());
  const report = await validator.validateBytes(bytes, { maxIssues: 0 });
  const { numErrors, numWarnings, messages } = report.issues;
  console.log('glTF validation:', numErrors, 'errors,', numWarnings, 'warnings');
  if (numErrors) throw Error(JSON.stringify(messages.filter((m) => m.severity === 0).slice(0, 4)));
  writeFileSync('NUTC-Sanmin.glb', bytes);
} finally {
  await b.close();
}

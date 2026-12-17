import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
export async function browser() {
  const opts = { headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=metal'] };
  try {
    return await chromium.launch({ ...opts, channel: 'chrome' });
  } catch {
    return chromium.launch(opts);
  }
}
export function file(f) {
  return pathToFileURL(resolve(f)).href;
}

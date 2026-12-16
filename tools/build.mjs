import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
export async function bundle(entry, flags = {}) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    write: false,
    target: 'es2021',
    legalComments: 'inline',
    define: flags,
  });
  return result.outputFiles[0].text.replaceAll('</script', '<\\/script');
}
if (process.argv[1] === import.meta.filename) {
  const code = await bundle('src/game.js', { __TEST__: 'false' });
  const html = readFileSync('src/ui.html', 'utf8')
    .replace('/*STYLE*/', () => readFileSync('src/game.css', 'utf8'))
    .replace('/*GAME*/', () => code);
  writeFileSync('index.html', html + '\n<!--\n' + readFileSync('node_modules/three/LICENSE', 'utf8') + '-->\n');
  console.log('Built index.html, ' + Math.round(Buffer.byteLength(html) / 1024) + ' KiB');
}

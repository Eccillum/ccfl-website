// Copies the Wrapped source folder into public/wrapped, with code comments stripped from what visitors download.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { transform } from 'esbuild';

const from = 'ClaudeDesktopDumps/CCFL Wrapped';
const to = 'public/wrapped';
for (const [file, loader] of [['wrapped.js', 'js'], ['wrapped-data.js', 'js'], ['wrapped.css', 'css']]) {
  const { code } = await transform(readFileSync(`${from}/${file}`, 'utf8'), { loader, charset: 'utf8', legalComments: 'none' });
  writeFileSync(`${to}/${file}`, code);
}
writeFileSync(`${to}/index.html`, readFileSync(`${from}/index.html`, 'utf8').replace(/<!--[\s\S]*?-->\s*/g, ''));
cpSync(`${from}/logos`, `${to}/logos`, { recursive: true });
console.log('public/wrapped is up to date');

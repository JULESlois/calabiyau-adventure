// Build a self-contained file that also runs directly from file://.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
const root = 'dist';
const read = (name) => readFileSync(join(root, name), 'utf8');
const artDir = join(root, 'stratos');
const entries = readdirSync(artDir)
  .filter((name) => name.endsWith('.webp'))
  .map((name) => [
    basename(name, '.webp'),
    'data:image/webp;base64,' + readFileSync(join(artDir, name)).toString('base64'),
  ]);
const atlas = Object.fromEntries(entries);
if (!atlas.gate || !atlas.rail) throw Error('Incomplete landscape atlas');
let page = read('index.html'),
  js = '';
page = page
  .replace(/<script\b[^>]*src="([^"]+\.js)"[^>]*><\/script>/g, (_, path) => {
    if (js) throw Error('Standalone expects a single entry chunk');
    js = read(path);
    return '';
  })
  .replace(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g, (_, path) => '<style>' + read(path) + '</style>');
if (!js || /<link[^>]*modulepreload/.test(page)) throw Error('Unexpected bundle layout');
page = page.replace(
  '</body>',
  () =>
    '<script>window.stringboundArt=' +
    JSON.stringify(atlas) +
    '</script>\n<script type="module">' +
    js.replace(/<\/script/gi, '<\\/script') +
    '</script>\n</body>',
);
const out = join(root, 'Calabiyau-Stratos.html');
writeFileSync(out, page);
console.log(out, entries.length + ' embedded textures', Buffer.byteLength(page) + ' bytes');

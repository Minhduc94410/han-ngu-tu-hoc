import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { buildCatalog } from './catalog.mjs';

const [app, out = 'dist'] = process.argv.slice(2);
if (!['home', 'quiz', 'reader'].includes(app)) throw Error('Use home, quiz or reader');
mkdirSync(out, { recursive: true });
if (app === 'home') {
  cpSync('home', out, { recursive: true });
  process.exit(0);
}

const quiz = app === 'quiz';
const read = path => readFileSync(path, 'utf8');
const save = (file, content) => writeFileSync(join(out, file), content);
const template = read(quiz ? 'kiem-tra-tieng-trung.html' : 'trinh_luyen_doc_tu_vung.html');
const pwa = quiz ? 'pwa-kiemtra' : 'pwa-luyendoc';
cpSync(pwa, out, { recursive: true });
const html = template.replace(/<script src="scripts\/(\w+).js"><\/script>/g,
  (_, name) => '<script>\n' + read('scripts/' + name + '.js').replaceAll('</script>', '<\\/script>') + '\n</script>');
save('index.html', html);
mkdirSync(join(out, 'backgrounds'), { recursive: true });
const hash = createHash('sha256').update(html).update(read(pwa + '/manifest.webmanifest'));
for (let i = 1; i <= 8; i++) {
  for (const suffix of ['.webp', '-thumb.webp']) {
    const asset = readFileSync('home/assets/' + i + suffix);
    hash.update(asset);
    save('backgrounds/' + i + suffix, asset);
  }
}
save('sw.js', read('scripts/sw.js').replace('BUILD_ID', app + '-' + hash.digest('hex').slice(0, 16)));
await buildCatalog(app, out);

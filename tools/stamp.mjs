// Run before every commit that changes css/ or js/:  node tools/stamp.mjs
// Puts a version (from the file's content) on each CSS/JS address, so a visitor's browser
// can never mix a new file with an old saved one.
import fs from 'fs';
import { createHash } from 'crypto';

const read = (f) => fs.readFileSync(f, 'utf8');
const version = (f) => createHash('sha1').update(read(f).replaceAll('\r\n', '\n')).digest('hex').slice(0, 8);

function stamp(page, refs) {
  let text = read(page);
  for (const [ref, file] of refs) {
    const parts = text.split(new RegExp(`(["'])${ref.replaceAll('.', '\\.')}(?:\\?v=\\w+)?\\1`));
    if (parts.length !== 3) throw new Error(`${ref} should appear once in ${page}`);
    text = `${parts[0]}${parts[1]}${ref}?v=${version(file)}${parts[1]}${parts[2]}`;
  }
  fs.writeFileSync(page, text);
}

// app.js first: its own version depends on the versions inside it
stamp('js/app.js', [['./data.js', 'js/data.js'], ['./soap3d.js', 'js/soap3d.js']]);
stamp('index.html', [['/css/fonts.css', 'css/fonts.css'], ['/css/styles.css', 'css/styles.css'], ['/js/app.js', 'js/app.js']]);
console.log('Versions updated');

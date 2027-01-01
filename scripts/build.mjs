// สร้าง styles.css, คัดลอกไลบรารี และเปลี่ยน VERSION ใน sw.js ให้ตรงกับเนื้อไฟล์
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('vendor', { recursive: true });
for (const [a, b] of [['react/umd/react.production.min.js', 'react.production.min.js'], ['react-dom/umd/react-dom.production.min.js', 'react-dom.production.min.js'], ['htm/dist/htm.umd.js', 'htm.umd.js']]) copyFileSync('node_modules/' + a, 'vendor/' + b);
execSync('npx @tailwindcss/cli -i src/styles.css -o styles.css --minify', { stdio: 'inherit' });
const h = createHash('sha256');
for (const f of ['index.html', 'styles.css', 'logic.js', 'store.js', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'vendor/react.production.min.js', 'vendor/react-dom.production.min.js', 'vendor/htm.umd.js']) h.update(readFileSync(f));
const v = h.digest('hex').slice(0, 10);
writeFileSync('sw.js', readFileSync('sw.js', 'utf8').replace(/const VERSION = '.*?'/, `const VERSION = '${v}'`));
console.log('build', v);

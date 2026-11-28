// Generates "Hey you" eye-style QR codes as plain SVG files: dots for data modules,
// the two top finder patterns drawn as eyes (blue pupil, white highlight).
// Uses the qrcode package from the frontend (run `npm install` in frontend/ first).
//
// Usage:   node design/gen-qr.cjs <out-dir> <base-url> <STICKER_ID>...
// Example: node design/gen-qr.cjs design/hackatum/qr https://hey-you.example/s/ MEME COFFEE BOARD
// Writes <out-dir>/qr-<STICKER_ID>.svg, encoding <base-url><STICKER_ID>.
const fs = require('fs');
const path = require('path');
const QR = require(path.join(__dirname, '../frontend/node_modules/qrcode'));

const [outDir, base, ...ids] = process.argv.slice(2);
if (!outDir || !base || ids.length === 0) {
  console.error('Usage: node design/gen-qr.cjs <out-dir> <base-url> <STICKER_ID>...');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const INK = '#15171E';
const BLUE = '#3355B3';
const f = (x) => Number(x.toFixed(2));

function finder(cx, cy, isEye) {
  let s = `<circle cx="${f(cx)}" cy="${f(cy)}" r="3" fill="none" stroke="${INK}" stroke-width="1"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="1.5" fill="${isEye ? BLUE : INK}"/>`;
  // The highlight stays off the centre row and column, so finder detection is not disturbed.
  if (isEye) s += `<circle cx="${f(cx + 0.55)}" cy="${f(cy - 0.55)}" r="0.42" fill="#FFFFFF"/>`;
  return s;
}

for (const id of ids) {
  const url = base + id;
  const qr = QR.create(url, { errorCorrectionLevel: 'M' });
  if (qr.version > 6) throw new Error(`${url} needs QR version ${qr.version}; use a shorter URL`);
  const n = qr.modules.size;
  const a = n - 7; // centre of the single alignment pattern in versions 2-6
  const hasAlign = qr.version >= 2;
  const inFinder = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
  const inAlign = (r, c) => hasAlign && Math.abs(r - a) <= 2 && Math.abs(c - a) <= 2;

  let dots = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c) && !inFinder(r, c) && !inAlign(r, c)) {
        dots += `<circle cx="${c + 0.5}" cy="${r + 0.5}" r="0.42"/>`;
      }
    }
  }
  let marks = finder(3.5, 3.5, true) + finder(n - 3.5, 3.5, true) + finder(3.5, n - 3.5, false);
  if (hasAlign) {
    marks += `<circle cx="${a + 0.5}" cy="${a + 0.5}" r="2" fill="none" stroke="${INK}" stroke-width="1"/>`;
    marks += `<circle cx="${a + 0.5}" cy="${a + 0.5}" r="0.5" fill="${INK}"/>`;
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * 12}" height="${n * 12}">` +
    `<g fill="${INK}">${dots}</g>${marks}</svg>\n`;
  fs.writeFileSync(path.join(outDir, `qr-${id}.svg`), svg);
  console.log(`qr-${id}.svg  v${qr.version}  ${n}x${n}  ${url}`);
}
